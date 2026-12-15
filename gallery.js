import { collections } from './artworks.js?v=b4fdc585c1c4'
import { setupInspector } from './inspect.js?v=43057f7d2a02'
import { paintOver, rollBrush } from './transitions.js?v=2e9887fe53da'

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

// Track the actual input so an attached keyboard still gets focus indicators.
document.addEventListener('pointerdown',event=>{
  root.classList.toggle('touch-input',event.pointerType==='touch')
},true)
document.addEventListener('keydown',()=>root.classList.remove('touch-input'),true)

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
  resetTouchPaging()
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

// Keep the moving images separate from the live layout and its scroll position.
function animateView(active, tiles, singleRect){
  if(!singleRect.width || !tiles.some(tile=>tile.work===active)) return
  const layer = document.createElement('div')
  layer.className = 'grid view-motion'
  layer.inert = true
  document.body.append(layer)
  const entering = view==='single'
  const timing = {duration:360, easing:'cubic-bezier(.22,.72,.15,1)', fill:'both'}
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
    tile.style.zIndex = 1
    tile.style.transformOrigin = '0 0'
    const destination = entering ? singleRect : rect
    const origin = entering ? rect : singleRect
    Object.assign(tile.style,box(destination))
    const dx = origin.left-destination.left
    const dy = origin.top-destination.top
    const sx = origin.width/destination.width
    const sy = origin.height/destination.height
    const motion = tile.animate([
      {transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`},
      {transform:'none'}
    ],timing)
    motion.onfinish = () => {
      if(viewLayer===layer) endViewMotion()
    }
    tile.querySelector('.caption').animate(
      [{opacity:1},{opacity:0,offset:.2},{opacity:0,offset:.7},{opacity:1}],timing)
    // Release any extra grid crop while object-fit maintains the painting's proportions.
    const image = tile.querySelector('img')
    const crop = getComputedStyle(image).scale
    if(crop!=='none') image.animate(frames({scale:crop},{scale:'1'}),timing)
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
  const atTop = scrollY<5 && active===grid.firstElementChild
  setView(entering?'single':'grid')
  lastSingle = active
  singleAnchor = active
  try { localStorage.setItem('pandaView',view) } catch {}
  if(atTop){
    window.scrollTo(0,0)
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
function renderCollection(){
  endViewMotion()
  lastSingle = null
  cancelSettle()
  clearHover()
  intro.dataset.collection = current.slug
  intro.querySelector('h1 span').textContent = current.name
  intro.querySelector('p').textContent = current.description
  $('#see-gallery').setAttribute('aria-label','Scroll to the '+current.name+' gallery')
  grid.setAttribute('aria-label',current.name)
  backGallery.href = `#${current.slug}`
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
      .map(width=>`art/preview/${work.id}-${width}.webp ${width}w`)
    const original = `art/${work.id}.jpg`
    if(previews.length) thumbnail.srcset = [...previews,`${original} ${work.width}w`].join(', ')
    thumbnail.src = original
    b.onclick = () => detail(work,b)
    return b
  }))
  singleAnchor = intro
  window.scrollTo(0,0)
}

// Let wheel and trackpad users scroll freely until momentum settles.
const touchScroll = matchMedia('(pointer:coarse)')
let singleAnchor, wheelStart = null, settleTimer, snapFrame
function cancelSettle(){
  cancelAnimationFrame(snapFrame)
  snapFrame = null
  clearTimeout(settleTimer)
  wheelStart = null
}
function singleItem(index){
  return index===0 ? intro : grid.children[index-1]
}
function singlePage(){
  return scrollY / grid.firstElementChild.getBoundingClientRect().height
}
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
  if(Math.abs(target-page)*step>1){
    const item = singleItem(target)
    if(!item) return
    const from = scrollY, distance = item.getBoundingClientRect().top
    const startTime = performance.now()
    function snap(now){
      const t = reduced.matches ? 1 : Math.min(1,Math.max(0,(now-startTime)/180))
      window.scrollTo(0,from+distance*(1-(1-t)**3))
      snapFrame = t<1 ? requestAnimationFrame(snap) : null
    }
    snapFrame = requestAnimationFrame(snap)
  }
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
// Native touch momentum can keep an almost-centred painting untappable.
// Track one page under the finger, then bring it to rest on release.
let touchPage, touchTarget, touchFrame, suppressSwipeClick = false
function resetTouchPaging(){
  cancelAnimationFrame(touchFrame)
  touchFrame = null
  touchTarget = null
  touchPage = null
  root.classList.remove('touch-paging')
}
function snapTouchPage(index){
  cancelAnimationFrame(touchFrame)
  const item = singleItem(Math.max(0,Math.min(grid.children.length,index)))
  const from = scrollY
  touchTarget = from+item.getBoundingClientRect().top
  root.classList.add('touch-paging')
  const start = performance.now()
  function settle(now){
    const progress = reduced.matches ? 1 : Math.min(1,(now-start)/130)
    window.scrollTo({top:from+(touchTarget-from)*(1-(1-progress)**3),behavior:'instant'})
    if(progress<1) touchFrame = requestAnimationFrame(settle)
    else resetTouchPaging()
  }
  touchFrame = requestAnimationFrame(settle)
}
gallery.addEventListener('pointerdown',event=>{
  if(event.pointerType!=='touch' || !event.isPrimary || !touchScroll.matches || view!=='single' || modal.open) return
  suppressSwipeClick = false
  if(touchTarget!==null) window.scrollTo({top:touchTarget,behavior:'instant'})
  resetTouchPaging()
  touchPage = {id:event.pointerId,y:event.clientY,x:event.clientX,from:scrollY,
    page:Math.round(singlePage()),started:event.timeStamp,dragging:false}
})
gallery.addEventListener('pointermove',event=>{
  const swipe = touchPage
  if(!swipe || swipe.id!==event.pointerId) return
  const delta = swipe.y-event.clientY
  if(!swipe.dragging){
    if(Math.abs(delta)<8 || Math.abs(delta)<Math.abs(event.clientX-swipe.x)) return
    swipe.dragging = true
    gallery.setPointerCapture(event.pointerId)
    root.classList.add('touch-paging')
  }
  const step = grid.firstElementChild.offsetHeight
  const distance = Math.max(-step,Math.min(step,delta))
  window.scrollTo({top:swipe.from+distance,behavior:'instant'})
})
gallery.addEventListener('pointerup',event=>{
  const swipe = touchPage
  if(!swipe || swipe.id!==event.pointerId) return
  touchPage = null
  if(!swipe.dragging) return
  suppressSwipeClick = true
  const delta = swipe.y-event.clientY
  const threshold = event.timeStamp-swipe.started<240 ? 28 : 64
  snapTouchPage(swipe.page+(Math.abs(delta)>=threshold ? Math.sign(delta) : 0))
})
function cancelTouchGesture(event){
  if(touchPage?.id===event.pointerId) resetTouchPaging()
}
gallery.addEventListener('pointercancel',cancelTouchGesture)
gallery.addEventListener('lostpointercapture',event=>{
  if(event.target===gallery) cancelTouchGesture(event)
})
gallery.addEventListener('click',event=>{
  if(suppressSwipeClick && event.detail){
    suppressSwipeClick = false
    event.preventDefault()
    event.stopPropagation()
  }
},true)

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
window.addEventListener('pointerdown',cancelSettle,{passive:true})

// Highlight immediately, then recheck the same screen coordinates after scrolling.
let candidate, mouse, scrollTimer, lastWheelAt = -Infinity
function clearHover(){
  candidate?.classList.remove('focused')
  candidate = null
}
function highlightAtPointer(){
  if(!entrance.hidden || !mouse || view!=='grid' || modal.open || grid.classList.contains('scrolling')) return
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

// Give the cursor label a little inertia.
const cursor = $('#cursor')
const footer = $('footer')
const viewerDialog = $('#viewer')
for(const svg of document.querySelectorAll('#browse svg')){
  for(const host of [modal,artist]) host.querySelector('.wordmark').append(svg.cloneNode(true))
}
// Native modal dialogs make everything outside them inert. Keep the live
// contact links and their pointer label inside the topmost dialog.
const contactHost = new MutationObserver(()=>{
  const host = viewerDialog.open ? viewerDialog : modal.open ? modal : document.body
  if(footer.parentElement===host) return
  for(const node of [footer,cursor]){
    if(host.moveBefore) host.moveBefore(node,null)
    else host.append(node)
  }
})
for(const dialog of [modal,viewerDialog]){
  contactHost.observe(dialog,{attributes:true,attributeFilter:['open']})
}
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

// Reconstruct the visible grid crop on the full image, then open it out
// as the painting travels to its final position without stretching.
let activeTile
function blendArtwork(tile,image,returning=false){
  // Start an interrupted opening from its current crop, but measure the
  // destination without transforms in case the viewport or dialog scrolled.
  const style = getComputedStyle(image)
  const full = {transform:style.transform,clipPath:style.clipPath==='none'?'inset(0px)':style.clipPath}
  for(const animation of image.getAnimations()) animation.cancel()
  const thumb = tile.querySelector('img')
  const frame = tile.querySelector('.preview').getBoundingClientRect()
  const source = thumb.getBoundingClientRect()
  const dest = image.getBoundingClientRect()
  if(!dest.width || !dest.height || !source.width) return
  const fit = getComputedStyle(thumb).objectFit==='cover' ? Math.max : Math.min
  const scale = fit(source.width/dest.width,source.height/dest.height)
  const dx = source.x+source.width/2, dy = source.y+source.height/2
  const inset = (length,edge) => Math.max(0,length/2-edge/scale)+'px'
  const crop = [inset(dest.height,dy-frame.top),inset(dest.width,frame.right-dx),
    inset(dest.height,frame.bottom-dy),inset(dest.width,dx-frame.left)]
  const x = dx-dest.left-dest.width/2, y = dy-dest.top-dest.height/2
  const small = {
    transform:`translate(${x}px,${y}px) scale(${scale})`,
    clipPath:`inset(${crop.join(' ')})`
  }
  const timing = {duration:370,easing:'cubic-bezier(.32,0,.14,1)'}
  thumb.animate([{opacity:0},{opacity:0}],timing)
  return image.animate(returning ? [full,small] : [small,full],timing)
}

function detail(work,tile){
  modal.classList.remove('closing')
  activeTile = tile
  cancelSettle()
  clearHover()
  const image = $('#art-image')
  const thumb = tile.querySelector('img')
  const fullSize = new URL(thumb.src,location.href).href
  image.src = thumb.currentSrc || fullSize
  image.dataset.id = work.id
  image.alt = work.title
  $('#art-title').textContent = work.title
  $('#created').textContent = work.created || 'Not recorded'
  $('#materials').textContent = work.materials || 'Not recorded'
  $('#photographed').textContent = work.photographed || 'Not recorded'
  $('#description').textContent = work.description
  modal.showModal()
  modal.scrollTop = 0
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

// Fade only the dialog surface and controls so the moving artwork and
// the shared contact strip stay opaque throughout the handoff.
async function closeDialog(dialog,glide){
  if(!dialog.open || dialog.classList.contains('closing')) return
  if(reduced.matches) return dialog.close()
  dialog.classList.add('closing')
  const motion = glide?.()
  const duration = motion ? 300 : 190
  const timing = {duration,easing:'ease-in-out',fill:'forwards'}
  const surface = dialog.querySelector('.dialog-surface')
  const paper = surface.animate([{opacity:getComputedStyle(surface).opacity},{opacity:0}],timing)
  const controls = [...dialog.querySelectorAll('.toolbar,.notes,#inspect .icon,#stage')].map(el=>
    el.animate([{opacity:getComputedStyle(el).opacity},{opacity:0}],{...timing,duration:190}))
  try{
    await (motion || paper).finished
    if(dialog.classList.contains('closing')) dialog.close()
  }catch{
    // Navigation may cancel the glide by opening a new piece.
  }finally{
    paper.cancel()
    controls.forEach(animation=>animation.cancel())
    if(!dialog.open) dialog.classList.remove('closing')
  }
}
function dismiss(){
  return closeDialog(modal,()=>blendArtwork(activeTile,$('#art-image'),true))
}
$('#close').onclick = dismiss
modal.oncancel = e => { e.preventDefault();dismiss() }

// Render the route and coordinate its transition.
let stopTransition
function route(animate=true){
  stopTransition?.()
  resetTouchPaging()
  const category = collections.find(({slug})=>location.hash===`#${slug}`)
  const wasArtist = !artist.hidden
  const about = location.hash==='#about'
  // Keep the outgoing page underneath the palette until the backdrop covers it.
  const showArtist = about || (wasArtist && !category)
  const opening = Boolean(category) || about
  const wasHome = root.classList.contains('landing')
  cancelSettle()
  endViewMotion()
  clearHover()
  const sourceName = modal.open ? modal.querySelector('.wordmark') : browse
  const nameFrom = !wasHome && animate && !reduced.matches && (about || (wasArtist && category))
    ? (about ? sourceName : artist.querySelector('.wordmark')).getBoundingClientRect() : null
  document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close())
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
    renderCollection()
  }

  function finish(){
    stopTransition = null
    root.classList.remove('crossing','returning')
    root.classList.toggle('landing',!opening)
    entrance.hidden = opening
    if(!opening) root.classList.remove('single-view')
    if(!opening || wasHome){
      // A palette visit starts a fresh collection view, even after a swipe.
      window.scrollTo({top:0,behavior:'instant'})
    }
    board.inert = false
    if(animate){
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
      window.scrollTo({top:0,behavior:'instant'})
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
  if(view==='single' && touchScroll.matches) return snapTouchPage(1)
  const target = view==='single' ? grid.firstElementChild : grid
  target?.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
}
logo.onclick = () => {
  history.pushState(null,'',location.pathname+location.search)
  route()
}
setupInspector(closeDialog)
window.addEventListener('hashchange',()=>route())
route(false)
