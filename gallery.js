import { setupInspector } from './inspect.js?v=2c11c792bdff'
import { paintOver, rollBrush } from './transitions.js?v=b034f8ff7977'

// Local edits do not change the published asset version. Read them on each reload.
const localPreview = ['localhost','127.0.0.1','[::1]'].includes(location.hostname)
const { collections } = await import(localPreview
  ? './artworks.js?preview=' + Date.now()
  : './artworks.js?v=864738737868')

const $ = selector => document.querySelector(selector)
const grid = $('#works')
const modal = $('#artwork-detail')
const toggle = $('#view-toggle')
const themeToggle = $('#theme-toggle')
const root = document.documentElement
const gallery = $('#gallery')
const intro = $('#collection-intro')
const artist = $('#artist')
const browse = $('#browse')
const backGallery = $('#back-gallery')
const logo = $('#logo')
const entrance = $('#entrance')
const board = entrance.querySelector('.board')
const brush = $('#brush')
const paints = collections.map(({slug})=>board.querySelector(`a[href="#${slug}"]`))
let current = collections[0]

// Escape dismisses the current control. Tab resumes visible keyboard navigation.
document.addEventListener('pointerdown',event=>{
  root.classList.remove('escape-input')
  root.classList.toggle('touch-input',event.pointerType==='touch')
},true)
document.addEventListener('keydown',event=>{
  if(['Shift','Alt','Control','Meta'].includes(event.key)) return
  root.classList.remove('touch-input')
  root.classList.toggle('escape-input',event.key==='Escape')
  if(event.key==='Escape'){
    document.activeElement?.blur()
    clearHover()
  }
},true)

function labelTheme(){
  const next = root.dataset.theme==='dark' ? 'light' : 'dark'
  themeToggle.title = 'Switch to '+next+' mode'
  themeToggle.setAttribute('aria-label',themeToggle.title)
}
labelTheme()
themeToggle.onclick = () => {
  root.dataset.theme = root.dataset.theme==='dark' ? 'light' : 'dark'
  labelTheme()
  try { localStorage.setItem('pandaTheme',root.dataset.theme) } catch {}
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let view = 'grid'
try {
  if(localStorage.getItem('pandaView')==='single') view = 'single'
} catch { /* Keep the in-memory preference when storage is unavailable. */ }

// Two runs of three contact pairs keep the loop seamless. Only the original
// pair belongs in the keyboard tab order and accessibility tree.
const contacts = $('#marquee .contacts')
for(let i=1;i<6;i++){
  const copy = contacts.cloneNode(true)
  copy.setAttribute('aria-hidden','true')
  copy.querySelectorAll('a').forEach(link=>link.tabIndex=-1)
  $('#marquee').append(copy)
}

// Scrub the running marquee itself, wrapping by one full repeat in either direction.
const strip = $('#marquee')
let drag, coast, suppressLink = false
strip.addEventListener('dragstart',e=>e.preventDefault())
strip.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0) return
  suppressLink = false
  const loop = strip.getAnimations()[0]
  if(!loop) return
  cancelAnimationFrame(coast)
  loop.pause()
  const period = loop.effect.getTiming().duration
  const rate = period / (strip.getBoundingClientRect().width/2)
  drag = {id:e.pointerId,origin:e.clientX,x:e.clientX,time:e.timeStamp,speed:0,loop,
    move(dx){
      loop.currentTime = ((loop.currentTime-dx*rate)%period+period)%period
    }}
  e.target.setPointerCapture(e.pointerId)
})
strip.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId) return
  if(!suppressLink && Math.abs(e.clientX-drag.origin)<6) return
  suppressLink = true
  const dx = e.clientX-drag.x
  drag.move(dx)
  drag.speed = dx/Math.max(8,e.timeStamp-drag.time)
  drag.x = e.clientX
  drag.time = e.timeStamp
})
strip.addEventListener('lostpointercapture',e=>{
  if(drag?.id!==e.pointerId) return
  const spin = drag
  drag = null
  let speed = e.timeStamp-spin.time>90 ? 0 : Math.max(-3,Math.min(3,spin.speed))
  let last = performance.now()
  function glide(now){
    if(Math.abs(speed)<.035) return spin.loop.play()
    const dt = Math.min(40,now-last)
    last = now
    spin.move(speed*dt)
    speed *= Math.exp(-dt/240)
    coast = requestAnimationFrame(glide)
  }
  glide(last)
})
strip.addEventListener('click',e=>{
  if(suppressLink && e.detail) e.preventDefault()
},true)

// Reuse the exact same artwork in the header, without nesting links in a button.
const mini = document.createElement('span')
mini.className = 'board'
mini.append(board.querySelector('.wood').cloneNode(true))
for(const paint of [...paints,brush]){
  const layer = document.createElement('span')
  layer.style.cssText = paint.style.cssText
  if(paint.id==='brush') layer.className = 'mini-brush'
  layer.append(paint.firstElementChild.cloneNode(true))
  mini.append(layer)
}
logo.append(mini)
function setView(next){
  cancelSettle()
  clearHover()
  view = next
  grid.className = view
  document.documentElement.classList.toggle('single-view',view==='single')
  for(const thumbnail of grid.querySelectorAll('img')) sizeThumbnail(thumbnail)
  const label = view==='grid' ? 'Switch to Single view' : 'Switch to Grid view'
  toggle.title = label
  toggle.setAttribute('aria-label',label)
}
let lastSingle, viewLayer
function endViewMotion(){
  if(!viewLayer) return
  viewLayer.remove()
  viewLayer = null
  grid.style.opacity = ''
}

const artworkTiming = {duration:370,easing:'cubic-bezier(.32,0,.14,1)'}

// Keep the moving images separate from the live layout and its scroll position.
function animateView(active, tiles, singleRect){
  if(!singleRect.width || !singleRect.height || !tiles.some(tile=>tile.work===active)) return
  const layer = document.createElement('div')
  layer.className = 'grid view-motion'
  layer.inert = true
  document.body.append(layer)
  const entering = view==='single'
  const timing = entering ? {...artworkTiming,fill:'both'} :
    {duration:360,easing:'cubic-bezier(.22,.72,.15,1)',fill:'both'}
  const frames = (small,large) => entering ? [small,large] : [large,small]
  const box = r => ({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})
  for(const {work,rect} of tiles){
    const tile = work.cloneNode(true)
    const thumbnail = tile.querySelector('img')
    const visibleSrc = work.querySelector('img').currentSrc
    if(visibleSrc){
      thumbnail.removeAttribute('srcset')
      thumbnail.src = visibleSrc
    }
    thumbnail.loading = 'eager'
    Object.assign(tile.style,box(rect))
    layer.append(tile)
    if(work!==active){
      tile.animate(frames({opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.92)'}),{
        ...timing,duration:entering?170:245,delay:entering?0:80
      })
      continue
    }
    // Measure the cropped grid copy before lifting the image out of its frame.
    const small = thumbnailPose(tile,singleRect)
    layer.append(thumbnail)
    Object.assign(thumbnail.style,box(singleRect),{position:'absolute',zIndex:1,objectFit:'contain'})
    const motion = thumbnail.animate(frames(small,{transform:'none',clipPath:'inset(0px)'}),timing)
    motion.onfinish = () => {
      if(viewLayer===layer) endViewMotion()
    }
    // The remaining caption follows the bottom-right corner of the painting.
    const shift = `translate(${singleRect.right-rect.right}px,${singleRect.bottom-rect.bottom}px)`
    tile.animate(frames({transform:'none'},{transform:shift}),timing)
    tile.querySelector('.caption').animate(
      [{opacity:1},{opacity:0,offset:.2},{opacity:0,offset:.7},{opacity:1}],timing)
  }
  grid.style.opacity = '0'
  viewLayer = layer
}
for(const event of ['wheel','touchstart','pointerdown','keydown','resize']){
  window.addEventListener(event,endViewMotion,{passive:true})
}

toggle.onclick = () => {
  endViewMotion()
  const entering = view==='grid'
  const top = $('header').offsetHeight, bottom = $('footer').getBoundingClientRect().top
  const visible = () => [...grid.children].map(work=>({
    work,rect:work.querySelector('.preview').getBoundingClientRect()
  })).filter(({rect})=>rect.bottom>top && rect.top<bottom)
  const tiles = visible()
  const overlap = ({rect})=>Math.min(bottom,rect.bottom)-Math.max(top,rect.top)
  const previous = entering && tiles.find(t=>t.work===lastSingle && overlap(t)>t.rect.height/2)
  const firstFull = !entering && tiles.find(t=>t.rect.top>=top-1 && t.rect.bottom<=bottom+1)
  const anchor = previous || firstFull || tiles.slice().sort((a,b)=>overlap(b)-overlap(a))[0]
  const active = anchor?.work || grid.firstElementChild
  const preview = active.querySelector('.preview')
  const before = preview.getBoundingClientRect()
  const atTop = galleryScroller().scrollTop<5 && active===grid.firstElementChild
  setView(entering?'single':'grid')
  lastSingle = active
  singleAnchor = active
  try { localStorage.setItem('pandaView',view) } catch {}
  if(atTop){
    galleryScroller().scrollTop = 0
    singleAnchor = intro
  }
  else active.scrollIntoView({block:entering?'start':'center',behavior:'instant'})
  if(reduced.matches || !active.querySelector('img').naturalWidth) return
  animateView(active,entering?tiles:visible(),entering?preview.getBoundingClientRect():before)
}

function sizeThumbnail(image){
  const ratio = Number(image.getAttribute('width')) / Number(image.getAttribute('height'))
  image.sizes = view==='single'
    ? `min(92vw, calc((100vh - 190px) * ${ratio}))`
    : `(max-width: 760px) ${Math.max(45,49*ratio)}vw, ${Math.max(30,27*ratio)}vw`
}

// Collection rendering and responsive artwork previews.
function artworkUrl(work, width){
  const version = work.version ? '?v='+work.version : ''
  if(width && width < work.width){
    return `art/preview/${work.id}-${width}.${work.framed ? 'svg' : 'webp'}${version}`
  }
  return `art/${work.id}.${work.framed ? 'svg' : 'jpg'}${version}`
}

function renderCollection(){
  endViewMotion()
  lastSingle = null
  cancelSettle()
  clearHover()
  intro.dataset.collection = current.slug
  const cover = current.works[0]
  intro.dataset.cover = cover?.id ?? ''
  intro.style.setProperty('--intro-art', cover ? `url("${artworkUrl(cover,960)}")` : 'none')
  intro.querySelector('h1 span').textContent = current.name
  intro.querySelector('p').textContent = current.description
  $('#see-gallery').setAttribute('aria-label','Scroll to the '+current.name+' gallery')
  grid.setAttribute('aria-label',current.name)
  grid.replaceChildren(...current.works.map(work => {
    const b = document.createElement('button')
    b.className = 'work'
    b.dataset.id = work.id
    b.style.setProperty('--ratio',work.width/work.height)
    b.setAttribute('aria-label',work.title)
    b.innerHTML = '<span class="frame"><span class="preview"><img alt=""></span>'+
      '<span class="caption"><span class="meta"><b></b></span></span></span>'
    b.querySelector('b').textContent = work.title
    const thumbnail = b.querySelector('img')
    thumbnail.width = work.width
    thumbnail.height = work.height
    thumbnail.loading = 'lazy'
    thumbnail.decoding = 'async'
    sizeThumbnail(thumbnail)
    const previews = [480,960].filter(width=>width<work.width)
      .map(width=>`${artworkUrl(work,width)} ${width}w`)
    const original = artworkUrl(work)
    if(previews.length) thumbnail.srcset = [...previews,`${original} ${work.width}w`].join(', ')
    thumbnail.src = original
    b.onclick = () => detail(work,b)
    return b
  }))
  singleAnchor = intro
  galleryScroller().scrollTop = 0
}

// Single view uses the same page boundaries for touch, wheel and trackpad.
const touchScroll = matchMedia('(pointer:coarse)')
function galleryScroller(){
  return touchScroll.matches && root.classList.contains('single-view') ? gallery : document.scrollingElement
}
let singleAnchor, wheelStart = null, settleTimer, snapFrame
let swipeStart = null
function cancelSettle(){
  cancelAnimationFrame(snapFrame)
  snapFrame = null
  clearTimeout(settleTimer)
  wheelStart = null
  swipeStart = null
  gallery.classList.remove('swiping','snapping')
}
function singleItem(index){
  return index===0 ? intro : grid.children[index-1]
}
function singlePage(){
  return scrollY / grid.firstElementChild.getBoundingClientRect().height
}
function snapToItem(item,touch=false){
  const start = performance.now()
  // Measure after the compositor delivers the last frame of a fast flick.
  snapFrame = requestAnimationFrame(firstFrame=>{
    const scroller = galleryScroller()
    const from = scroller.scrollTop, distance = item.getBoundingClientRect().top
    // Give a full swipe 350 ms, but finish small corrections sooner to avoid drift.
    const duration = touch ? Math.min(350,60+Math.abs(distance)) : 180
    function snap(now){
      const t = reduced.matches ? 1 : Math.min(1,Math.max(0,(now-start)/duration))
      const progress = touch ? t*(1.6-.6*t) : 1-(1-t)**3
      scroller.scrollTo({top:from+distance*progress,behavior:'instant'})
      if(t<1) snapFrame = requestAnimationFrame(snap)
      else cancelSettle()
    }
    snap(firstFrame)
  })
}

// Keep the native drag. On release, finish in one short movement without
// letting browser momentum or a second CSS snap continue past the landing.
window.addEventListener('touchstart',e=>{
  if(e.touches.length!==1) return cancelSettle()
  if(!touchScroll.matches || view!=='single' || gallery.hidden || !entrance.hidden ||
     modal.open || window.visualViewport?.scale>1) return
  swipeStart = gallery.scrollTop
},{passive:true})
window.addEventListener('touchmove',()=>{
  if(swipeStart!==null) gallery.classList.add('swiping')
},{passive:true})
window.addEventListener('touchcancel',cancelSettle,{passive:true})
window.addEventListener('touchend',()=>{
  if(swipeStart===null) return
  const start = swipeStart
  swipeStart = null
  const delta = gallery.scrollTop-start
  if(Math.abs(delta)<1) return cancelSettle()
  const height = grid.firstElementChild.getBoundingClientRect().height
  const step = Math.abs(delta)>Math.min(60,height*.1) ? Math.sign(delta) : 0
  const target = Math.round(start/height)+step
  singleAnchor = singleItem(Math.max(0,Math.min(target,grid.childElementCount)))
  gallery.classList.add('snapping')
  snapToItem(singleAnchor,true)
},{passive:true})

// Let wheel and trackpad users scroll freely until momentum settles.
function scheduleSettle(){
  clearTimeout(settleTimer)
  settleTimer = setTimeout(settleSingle,48)
}
function settleSingle(){
  const start = wheelStart
  cancelSettle()
  if(gallery.hidden || view!=='single' || modal.open || touchScroll.matches) return
  const page = singlePage()
  let target = Math.round(page)
  const step = grid.firstElementChild.getBoundingClientRect().height
  if(target===start && Math.abs(page-start)>Math.min(38/step,.1)){
    target += Math.sign(page-start)
  }
  const item = singleItem(target)
  if(item && Math.abs(target-page)*step>1) snapToItem(item)
}
window.addEventListener('wheel',e=>{
  if(gallery.hidden || !entrance.hidden || view!=='single' || modal.open || touchScroll.matches || e.ctrlKey || !e.deltaY) return
  if(snapFrame) cancelSettle()
  if(wheelStart===null){
    const page = singlePage()
    wheelStart = e.deltaY>0 ? Math.floor(page+.005) : Math.ceil(page-.005)
  }
  scheduleSettle()
},{passive:true})
let galleryWidth = innerWidth, galleryHeight = innerHeight
window.addEventListener('scroll',()=>{
  if(gallery.hidden || !entrance.hidden || view!=='single' || modal.open || touchScroll.matches ||
     galleryWidth!==innerWidth || galleryHeight!==innerHeight) return
  singleAnchor = singleItem(Math.round(singlePage()))
  if(!snapFrame) scheduleSettle()
},{passive:true})
window.addEventListener('resize',()=>{
  galleryWidth = innerWidth
  galleryHeight = innerHeight
  if(gallery.hidden || !entrance.hidden || view!=='single' || modal.open || touchScroll.matches) return
  cancelSettle()
  singleAnchor?.scrollIntoView({block:'center',behavior:'instant'})
})
window.addEventListener('pointerdown',()=>{
  if(gallery.classList.contains('snapping')) singleAnchor.scrollIntoView({block:'start',behavior:'instant'})
  cancelSettle()
},{passive:true})

// Highlight immediately, then recheck the same screen coordinates after scrolling.
let candidate, mouse, scrollTimer, lastWheelAt = -Infinity
function clearHover(){
  candidate?.classList.remove('focused')
  candidate = null
}
function highlightAtPointer(){
  if(root.classList.contains('escape-input') || !entrance.hidden || !mouse || view!=='grid' || modal.open || grid.classList.contains('scrolling')) return
  const work = document.elementFromPoint(mouse.x,mouse.y)?.closest('.work')
  if(work===candidate) return
  clearHover()
  if(!work) return
  candidate = work
  work.classList.add('focused')
  positionLabel(mouse.x,mouse.y)
}
// A moving link can pass under a stationary pointer without updating :hover.
let highlightedContact = null
function trackContact(){
  const link = mouse && document.elementFromPoint(mouse.x,mouse.y)?.closest('.contacts a')
  if(link!==highlightedContact){
    highlightedContact?.classList.remove('highlighted')
    highlightedContact = link
    link?.classList.add('highlighted')
    if(link) positionLabel(mouse.x,mouse.y,link)
  }
  if(link) requestAnimationFrame(trackContact)
}
document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse') return
  // Browsers may emit a stationary pointer event when a dialog disappears.
  if(e.movementX || e.movementY) root.classList.remove('escape-input')
  mouse = {x:e.clientX,y:e.clientY}
  if(e.target.closest('.contacts a')){
    if(!highlightedContact) trackContact()
    else positionLabel(mouse.x,mouse.y,highlightedContact)
  }
  highlightAtPointer()
})
function forgetMouse(){
  mouse = null
  clearHover()
}
document.documentElement.addEventListener('pointerleave',forgetMouse)
window.addEventListener('blur',forgetMouse)
function finishScroll(){
  if(!grid.classList.contains('scrolling')) return
  // Some browsers report a scroll end for each individual wheel tick.
  const remaining = 85 - (performance.now()-lastWheelAt)
  clearTimeout(scrollTimer)
  if(remaining>0){
    scrollTimer = setTimeout(finishScroll,Math.ceil(remaining))
    return
  }
  grid.classList.remove('scrolling')
  highlightAtPointer()
}
window.addEventListener('scroll',()=>{
  if(view!=='grid') return
  grid.classList.add('scrolling')
  clearHover()
  if(!('onscrollend' in document)){
    clearTimeout(scrollTimer)
    scrollTimer = setTimeout(finishScroll,90)
  }
},{passive:true})
window.addEventListener('wheel',e=>{
  if(view==='grid' && !modal.open && !e.ctrlKey) lastWheelAt = performance.now()
},{passive:true})
document.addEventListener('scrollend',finishScroll)

const viewerDialog = $('#viewer')
for(const svg of document.querySelectorAll('#browse svg')){
  for(const host of [modal,artist]) host.querySelector('.wordmark').append(svg.cloneNode(true))
}

// Keep the footer mounted and interactive. Only the layer underneath the
// current dialog becomes inert, so the marquee never changes parents.
function setBackgroundInert(dialog,inert){
  if(dialog===viewerDialog) modal.inert = inert
  else {
    gallery.inert = inert
    $('header').inert = inert
  }
}
function showDialog(dialog){
  dialog.show()
  setBackgroundInert(dialog,true)
}
function finishDialog(dialog){
  setBackgroundInert(dialog,false)
  dialog.close()
  if(root.classList.contains('escape-input')) document.activeElement?.blur()
  dialog.classList.remove('closing')
}

// Give the cursor label a little inertia.
const cursor = $('#cursor')
let px=0, py=0, tx=0, ty=0, follow
function moveLabel(){
  px += (tx-px)*.24
  py += (ty-py)*.24
  cursor.style.transform = 'translate('+px+'px,'+py+'px)'
  follow = Math.abs(tx-px)+Math.abs(ty-py)>.2 ? requestAnimationFrame(moveLabel) : 0
}
function positionLabel(x,y,link){
  const label = link ? link.dataset.cursor : 'View ↗'
  const changed = cursor.textContent!==label
  if(changed) cursor.textContent = label
  tx = Math.min(root.clientWidth-cursor.offsetWidth-8,x+15)
  ty = link ? Math.min(y-12,link.getBoundingClientRect().top-6)-cursor.offsetHeight : y+10
  if(changed || reduced.matches || Math.hypot(tx-px,ty-py)>180){
    px=tx
    py=ty
  }
  if(!follow){
    moveLabel()
  }
}
grid.onpointermove = e => positionLabel(e.clientX,e.clientY)

// Both ways of expanding a thumbnail reveal the crop without stretching the art.
function thumbnailPose(tile,dest){
  const thumb = tile.querySelector('img')
  const frame = tile.querySelector('.preview').getBoundingClientRect()
  const source = thumb.getBoundingClientRect()
  const fit = getComputedStyle(thumb).objectFit==='cover' ? Math.max : Math.min
  const scale = fit(source.width/dest.width,source.height/dest.height)
  const dx = source.x+source.width/2, dy = source.y+source.height/2
  const inset = (length,edge) => Math.max(0,length/2-edge/scale)+'px'
  const crop = [inset(dest.height,dy-frame.top),inset(dest.width,frame.right-dx),
    inset(dest.height,frame.bottom-dy),inset(dest.width,dx-frame.left)]
  const x = dx-dest.left-dest.width/2, y = dy-dest.top-dest.height/2
  return {
    transform:`translate(${x}px,${y}px) scale(${scale})`,
    clipPath:`inset(${crop.join(' ')})`
  }
}

let activeTile, thumbnailFade
function blendArtwork(tile,image,returning=false){
  // Start an interrupted opening from its current crop, but measure the
  // destination without transforms in case the viewport or dialog scrolled.
  const style = getComputedStyle(image)
  const full = {transform:style.transform,clipPath:style.clipPath==='none'?'inset(0px)':style.clipPath}
  for(const animation of image.getAnimations()) animation.cancel()
  const dest = image.getBoundingClientRect()
  if(!dest.width || !dest.height) return
  const small = thumbnailPose(tile,dest)
  // A quick close can finish before the opening animation would have ended.
  thumbnailFade?.cancel()
  thumbnailFade = tile.querySelector('img').animate([{opacity:0},{opacity:0}],artworkTiming)
  return image.animate(returning ? [full,small] : [small,full],artworkTiming)
}

function detail(work,tile){
  activeTile = tile
  cancelSettle()
  clearHover()
  const image = $('#art-image')
  const thumb = tile.querySelector('img')
  const fullSize = new URL(thumb.src,location.href).href
  image.src = thumb.currentSrc || fullSize
  image.dataset.id = work.id
  image.dataset.original = thumb.getAttribute("src")
  image.alt = work.title
  $('#art-title').textContent = work.title
  $('#created').textContent = work.created || 'Not recorded'
  $('#materials').textContent = work.materials || 'Not recorded'
  $('#photographed').textContent = work.photographed || 'Not recorded'
  $('#description').textContent = work.description
  showDialog(modal)
  modal.querySelector('.detail-scroll').scrollTop = 0
  const glide = reduced.matches ? null : blendArtwork(tile,image)
  if(image.src!==fullSize){
    const original = new Image()
    original.src = fullSize
    // Keep the same decoded pixels visible until the artwork lands.
    Promise.all([original.decode(),glide?.finished]).then(()=>{
      if(activeTile===tile && modal.open && !modal.classList.contains('closing')) image.src = fullSize
    }).catch(()=>{})
  }
}

// Capture a partially opened dialog before cancelling its entrance animation.
async function closeDialog(dialog,glide){
  if(!dialog.open || dialog.classList.contains('closing')) return
  if(reduced.matches) return finishDialog(dialog)
  const layers = [...dialog.querySelectorAll('.dialog-surface,.toolbar,.notes,#inspect .icon,#stage')]
    .map(el=>({el,opacity:getComputedStyle(el).opacity}))
  // Measure the return position before changing the dialog's styles.
  const motion = glide?.()
  dialog.classList.add('closing')
  const fades = layers.map(({el,opacity})=>{
    const notes = el.classList.contains('notes')
    const surface = motion && el.classList.contains('dialog-surface')
    const duration = surface ? 300 : 190
    return el.animate([{opacity},{opacity:0}],{
      duration:notes ? 100 : duration,easing:notes ? 'ease-out' : 'ease-in-out',fill:'both'
    })
  })
  try{
    await Promise.all([motion?.finished,...fades.map(fade=>fade.finished)])
    if(dialog.classList.contains('closing')) finishDialog(dialog)
  }catch{
    // Navigation may cancel the glide by opening a new piece.
  }finally{
    fades.forEach(animation=>animation.cancel())
  }
}
function dismiss(){
  return closeDialog(modal,()=>blendArtwork(activeTile,$('#art-image'),true))
}
$('#close').onclick = dismiss
modal.oncancel = e => { e.preventDefault();dismiss() }
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape' || (!modal.open && (artist.hidden || !entrance.hidden))) return
  e.preventDefault()
  if(e.repeat) return
  if(viewerDialog.open) closeDialog(viewerDialog)
  else if(modal.open) dismiss()
  else backGallery.click()
})

// Render the route and coordinate its transition.
let stopTransition, galleryReturn
function route(animate=true){
  stopTransition?.()
  const category = collections.find(({slug})=>location.hash===`#${slug}`)
  const wasArtist = !artist.hidden
  const about = location.hash==='#about'
  // Keep the outgoing page underneath the palette until the backdrop covers it.
  const showArtist = about || (wasArtist && !category)
  const opening = Boolean(category) || about
  const wasHome = root.classList.contains('landing')
  if(about){
    // The palette starts a new visit. Only the gallery wordmark has a place to resume.
    galleryReturn = wasHome ? null : {category:current,top:galleryScroller().scrollTop}
    backGallery.href = galleryReturn ? '#'+current.slug : '#all-works'
  }
  cancelSettle()
  endViewMotion()
  clearHover()
  const sourceName = modal.open ? modal.querySelector('.wordmark') : browse
  const nameFrom = !wasHome && animate && !reduced.matches && (about || (wasArtist && category))
    ? (about ? sourceName : artist.querySelector('.wordmark')).getBoundingClientRect() : null
  if(viewerDialog.open) finishDialog(viewerDialog)
  if(modal.open) finishDialog(modal)
  entrance.hidden = false
  root.classList.remove('landing')
  gallery.hidden = showArtist
  artist.hidden = !showArtist
  toggle.hidden = showArtist
  browse.hidden = showArtist
  backGallery.hidden = !showArtist
  if(about){
    root.classList.remove('single-view')
    window.scrollTo(0,0)
  }else if(category){
    current = category
    setView(view)
    if(wasArtist && galleryReturn?.category===category){
      galleryScroller().scrollTo({top:galleryReturn.top,behavior:'instant'})
    }else renderCollection()
  }
  if(!about) galleryReturn = null

  function finish(){
    stopTransition = null
    root.classList.remove('crossing','returning')
    root.classList.toggle('landing',!opening)
    entrance.hidden = opening
    if(!opening) root.classList.remove('single-view')
    if(!opening || wasHome){
      // A palette visit starts a fresh collection view, even after a swipe.
      galleryScroller().scrollTo({top:0,behavior:'instant'})
    }
    board.inert = false
    if(animate && !root.classList.contains('escape-input')){
      const target = about ? backGallery : opening ? browse : paints[collections.indexOf(current)]
      target.focus({preventScroll:true})
    }
  }
  if(nameFrom?.width){
    entrance.hidden = true
    const name = about ? artist.querySelector('.wordmark') : browse
    const to = name.getBoundingClientRect()
    const dx = nameFrom.x + nameFrom.width/2 - to.x - to.width/2
    const dy = nameFrom.y + nameFrom.height/2 - to.y - to.height/2
    const flight = name.animate([
      {transform:`translate(${dx}px,${dy}px) scale(${nameFrom.width/to.width})`},
      {transform:'none'}
    ],{duration:410,easing:'cubic-bezier(.45,0,.15,1)'})
    const story = (about ? $('.artist-story') : gallery).animate([{opacity:0,translate:'0 24px'}, {opacity:1,translate:'0 0'}],
      {delay:140,duration:300,fill:'backwards',easing:'ease-out'})
    stopTransition = story.onfinish = ()=>{
      story.onfinish = null
      flight.cancel()
      story.cancel()
      finish()
    }
    return
  }
  if(!animate || reduced.matches || wasHome!==opening) return finish()
  root.classList.add('crossing')
  board.inert = true
  if(opening){
    stopTransition = about ? rollBrush(entrance,brush,finish) : paintOver(current.paint,()=>{
      galleryScroller().scrollTo({top:0,behavior:'instant'})
      entrance.hidden = true
    },finish,reduced)
    return
  }
  root.classList.add('returning')
  const from = board.getBoundingClientRect(), to = mini.getBoundingClientRect()
  const small = 'translate('+(to.x-from.x)+'px,'+(to.y-from.y)+'px) scale('+(to.width/from.width)+')'
  const timing = {duration:570,easing:'cubic-bezier(.65,0,.18,1)',direction:'reverse',fill:'both'}
  const backdrop = $('#landing-backdrop').animate([{opacity:1,offset:.15},{opacity:0}],timing)
  const lettering = $('#portfolio-title').animate([{opacity:1},{opacity:0,offset:.45},{opacity:0}],timing)
  const flight = board.animate([{transform:'none'},{transform:small}],timing)
  stopTransition = flight.onfinish = () => {
    flight.onfinish = stopTransition = null
    flight.cancel()
    lettering.cancel()
    backdrop.cancel()
    finish()
  }
}
$('#see-gallery').onclick = () => {
  const target = view==='single' ? grid.firstElementChild : grid
  target?.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
}
logo.onclick = () => {
  history.pushState(null,'',location.pathname+location.search)
  route()
}
setupInspector(showDialog,closeDialog)
window.addEventListener('hashchange',()=>route())
route(false)
