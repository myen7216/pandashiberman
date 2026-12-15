// Category membership uses the photo IDs above. All Works always includes every photo.
const categories = [
  {
    name:'All Works', paint:'#fffdf6',
    description:'Panda’s paintings, prints and drawings share this space with sketchbook pages and works in progress. Follow a colour or a familiar shape from one piece to the next.'
  },
  {
    name:'Inking', paint:'#085bc2', ids:[1115,5986,5976,5980,5960,5993,'FullSizeRender'],
    description:'Inking uses a pen or brush to define shapes with ink. A single line can trace an edge. A cluster of short strokes can turn that edge into a shadow.'
  },
  {
    name:'Still Life', paint:'#ec820b', ids:[5983,5982,5959,5974,5975,5979],
    description:'Still life is the art of arranging and depicting everyday objects. A candle, an onion and a loaf of bread become a study of how light falls across a table.'
  },
  {
    name:'Landscape', paint:'#079f46', ids:[5972,5970,5965,5991,5968,5981,5966,5964,5967,5977,5969],
    description:'A landscape shows a place through the artist’s eyes. A winding path can lead you into the distance, while a change in colour can tell you the time of day.'
  },
  {
    name:'Abstract', paint:'#8749ba', ids:[5971,5963,5985,5988,5984,5995],
    description:'Abstract art uses colour, line and shape to suggest a feeling or a sense of movement. Try following one colour as it disappears and returns across the picture.'
  },
  {
    name:'Work in Progress', paint:'#ef4983', ids:[5989,5990,5962,5994,5987,5978,5992],
    description:'A work in progress offers a glimpse of a piece as it takes shape. Here you can see the first layers of paint, the colours mixed at the table and the canvas still on the easel.'
  }
]
for(const category of categories){
  category.works = category.ids ? works.filter(({id}) => category.ids.includes(id)) : works
}
let current = categories[0]

const $ = selector => document.querySelector(selector)
const grid = $('section'), modal = $('dialog[aria-labelledby="art-title"]')
const toggle = $('#view-toggle')
const themeToggle = $('#theme-toggle')
const root = document.documentElement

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
const pad = value => String(value).padStart(2,'0')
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

const intro = $('#collection-intro')
const gallery = $('#gallery')
const artist = $('#artist')
const backGallery = $('#back-gallery')
const logo = $('#logo')
const entrance = $('#entrance')
const board = entrance.querySelector('.board')
const paints = categories.map(category=>board.querySelector('a[aria-label="'+category.name+'"]'))
// Reuse the exact same artwork in the header, without nesting links in a button.
const mini = document.createElement('span')
mini.className = 'board'
mini.append(board.querySelector('.wood').cloneNode(true))
for(const paint of [...paints,$('#brush')]){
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

function show(){
  endViewMotion()
  lastSingle = null
  cancelSettle()
  clearHover()
  intro.dataset.collection = location.hash.slice(1)
  intro.querySelector('h1 span').textContent = current.name
  intro.querySelector('p').textContent = current.description
  $('#see-gallery').setAttribute('aria-label','Scroll to the '+current.name+' gallery')
  grid.setAttribute('aria-label',current.name)
  backGallery.href = location.hash
  grid.replaceChildren(...current.works.map((work,i) => {
    const b = document.createElement('button')
    b.className = 'work'
    b.dataset.id = work.id
    b.style.setProperty('--ratio',work.width/work.height)
    b.setAttribute('aria-label',work.title)
    b.innerHTML = '<span class="frame"><span class="preview"><img alt=""></span>'+
      '<span class="caption"><span class="number">'+pad(i+1)+'.</span><span class="meta"><b></b></span></span></span>'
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

// Touch uses native snapping. Keep wheel and trackpad scrolling free until
// momentum ends, so a small deliberate wheel movement can still turn a page.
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

// Each pass is a bowed stroke made of overlapping bristles. Keep their
// lengths and highlights fixed so the paint stays still behind the brush.
function paintOver(colour, uncover, finish){
  const canvas = document.createElement('canvas')
  canvas.className = 'paint-curtain'
  canvas.setAttribute('aria-hidden','true')
  const ctx = canvas.getContext('2d')
  if(!ctx){uncover();finish();return null}
  // The paint has soft texture. A smaller backing buffer keeps the
  // full-screen redraws affordable on high-density screens.
  const scale = Math.min(devicePixelRatio,900/Math.max(innerWidth,innerHeight))
  const w = canvas.width = Math.round(innerWidth*scale)
  const h = canvas.height = Math.round(innerHeight*scale)
  const count = 2
  const step = h/count
  const strokes = Array.from({length:count},(_,i)=>{
    const strip = document.createElement('canvas')
    strip.width = w
    strip.height = Math.ceil(step*2)
    const brush = strip.getContext('2d')
    const bend = (i%2 ? .14 : -.12)*step
    const edge = new Path2D()
    edge.moveTo(-2*w,0)
    brush.fillStyle = colour
    brush.fillRect(0,step*.28,w,step*1.44)
    for(let j=0;j<step*1.8;j++){
      const t = j/(step*1.8)
      const y = step*(.17+t*1.66)
      const tip = .08*Math.sin(t*19+i)+.04*Math.cos(t*54)+Math.random()*.09
      edge.lineTo(w*tip,y)
      brush.beginPath()
      brush.moveTo(0,y)
      brush.quadraticCurveTo(w/2,y+bend,w,y)
      brush.strokeStyle = colour
      brush.lineWidth = 2.4
      brush.stroke()
      brush.strokeStyle = Math.random()>.52 ? 'white' : '#28132a'
      brush.globalAlpha = Math.random()*.11
      brush.lineWidth = 1.35
      brush.stroke()
      brush.globalAlpha = 1
    }
    edge.lineTo(-2*w,step*2)
    edge.closePath()
    return {strip,edge}
  })
  function sweep(progress,erase){
    ctx.globalCompositeOperation = erase ? 'destination-out' : 'source-over'
    for(let i=0;i<count;i++){
      const p = Math.min(1,progress*(count+.2)-i)
      if(p<=0) break
      const row = erase ? count-1-i : i
      const {strip,edge} = strokes[row]
      const end = (p*1.5-.28)*w
      ctx.save()
      if((i%2===0)===erase){ctx.translate(w,0);ctx.scale(-1,1)}
      ctx.transform(1,-.24*step/w,0,1,0,(row-.38)*step)
      if(p<1){
        ctx.translate(end,0)
        ctx.clip(edge)
        ctx.translate(-end,0)
      }
      ctx.drawImage(strip,0,0)
      ctx.restore()
    }
  }
  document.body.append(canvas)
  const painted = document.createElement('canvas')
  painted.width = w
  painted.height = h
  const paintedContext = painted.getContext('2d')
  let frame, start, covered = false
  const paintMs = 360, wipeStart = paintMs + 30, wipeMs = 300
  function stop(){
    cancelAnimationFrame(frame)
    canvas.remove()
    finish()
  }
  function draw(now){
    start ??= now
    const elapsed = now-start
    if(!covered){
      ctx.clearRect(0,0,w,h)
      sweep(Math.min(1,elapsed/paintMs),false)
      if(elapsed>=paintMs){
        paintedContext.drawImage(canvas,0,0)
        covered = true
        uncover()
        // Paint one fully covered frame before revealing the next page,
        // even if a slow frame crossed both timeline thresholds.
        frame = requestAnimationFrame(draw)
        return
      }
    }
    if(elapsed>wipeStart){
      // Start from the same full coat every frame, so the wipe edge is
      // independent of how many frames the device rendered.
      ctx.globalCompositeOperation = 'copy'
      ctx.drawImage(painted,0,0)
      sweep((elapsed-wipeStart)/wipeMs,true)
    }
    if(elapsed>=wipeStart+wipeMs || reduced.matches) stop()
    else frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)
  return stop
}


// Lift the brush free of the board so the landing page can wipe away behind it.
function rollBrush(finish){
  const brush = $('#brush')
  const box = brush.getBoundingClientRect()
  const roll = brush.firstElementChild.cloneNode(true)
  roll.classList.add('brush-roll')
  const width = brush.offsetWidth
  const height = brush.offsetHeight
  roll.style.cssText = `width:${width}px;height:${height}px;left:${box.x+(box.width-width)/2}px;top:${box.y+(box.height-height)/2}px`
  document.body.append(roll)
  brush.style.visibility = 'hidden'
  const x = box.x+box.width/2, y = box.y+box.height/2
  const upright = dx => `translate(${dx-x}px,${innerHeight/2-y}px) rotate(66deg) scale(${innerHeight/width})`
  const timing = {duration:630,fill:'both'}
  const flight = roll.animate([
    {transform:'rotate(3.6deg)',easing:'ease-in-out'},
    {transform:upright(0),offset:.38},
    {transform:upright(innerWidth),offset:.9},
    {transform:upright(innerWidth+Math.max(innerWidth*.1923,innerHeight*.1))}
  ],timing)
  const wipe = entrance.animate([
    {clipPath:'inset(0 0 0 0)',offset:.38},
    {clipPath:'inset(0 0 0 100%)',offset:.9}, {clipPath:'inset(0 0 0 100%)'}
  ],timing)
  return flight.onfinish = ()=>{
    flight.onfinish = null
    flight.cancel()
    wipe.cancel()
    roll.remove()
    brush.style.visibility = ''
    finish()
  }
}

let stopTransition
function route(animate=true){
  stopTransition?.()
  const category = categories[paints.findIndex(link=>link.hash===location.hash)]
  const wasArtist = !artist.hidden
  const about = location.hash==='#about'
  // Keep the outgoing page underneath the palette until the backdrop covers it.
  const showArtist = about || (wasArtist && !category)
  const opening = Boolean(category) || about
  const wasHome = root.classList.contains('landing')
  cancelSettle()
  endViewMotion()
  clearHover()
  const sourceName = modal.open ? modal.querySelector('.wordmark') : $('#browse')
  const nameFrom = !wasHome && animate && !reduced.matches && (about || (wasArtist && category))
    ? (about ? sourceName : artist.querySelector('.wordmark')).getBoundingClientRect() : null
  document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close())
  entrance.hidden = false
  root.classList.remove('landing')
  gallery.hidden = showArtist
  artist.hidden = !showArtist
  toggle.hidden = showArtist
  $('#browse').hidden = showArtist
  backGallery.hidden = !showArtist
  if(about){
    root.classList.remove('single-view')
    window.scrollTo(0,0)
  }else if(category){
    current = category
    setView(view)
    show()
  }

  function finish(){
    stopTransition = null
    root.classList.remove('crossing','returning')
    root.classList.toggle('landing',!opening)
    entrance.hidden = opening
    board.inert = false
    if(animate){
      const target = about ? backGallery : opening ? $('#browse') : paints[categories.indexOf(current)]
      target.focus({preventScroll:true})
    }
  }
  if(nameFrom?.width){
    entrance.hidden = true
    const name = about ? artist.querySelector('.wordmark') : $('#browse')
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
    stopTransition = about ? rollBrush(finish) : paintOver(current.paint,()=>{entrance.hidden = true},finish)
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
window.addEventListener('hashchange',()=>route())
route(false)
