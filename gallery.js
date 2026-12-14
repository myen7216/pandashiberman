// Category membership uses the photo IDs above. All Works always includes every photo.
const categories = [
  {name:'All Works', paint:'white'},
  {name:'Inking', paint:'blue', ids:[1115,5986,5976,5980,5960,5993,'FullSizeRender']},
  {name:'Still Life', paint:'orange', ids:[5983,5982,5959,5974,5975,5979]},
  {name:'Landscape', paint:'green', ids:[5972,5970,5965,5991,5968,5981,5966,5964,5967,5977,5969]},
  {name:'Abstract', paint:'purple', ids:[5971,5963,5985,5988,5984,5995]},
  {name:'WIP', paint:'pink', ids:[5989,5990,5962,5994,5987,5978,5992]}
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

const menu = $('#categories')
const bannerArt = $('.banner-art')
// All Works and individual collections have different menu heights.
new ResizeObserver(()=>{
  bannerArt.style.setProperty('--menu-height',menu.offsetHeight+'px')
}).observe(menu)
const logo = $('#logo')
const palette = $('#palette')
const entrance = $('#entrance')
const board = entrance.querySelector('.board')
const paints = categories.map(category=>board.querySelector('a[aria-label="'+category.name+'"]'))
// Reveal the board and the hand lettering together on the first visit.
const layers = [$('#landing-art'),$('#portfolio-title'),...board.querySelectorAll('image')]
Promise.allSettled(layers.map(image=>image.decode?.())).then(()=>{
  entrance.removeAttribute('aria-busy')
})
// Reuse the exact same artwork in the header, without nesting links in a button.
const mini = document.createElement('span')
mini.className = 'board'
mini.append(board.querySelector('.wood').cloneNode(true))
for(const paint of paints){
  const layer = document.createElement('span')
  layer.style.cssText = paint.style.cssText
  layer.append(paint.firstElementChild.cloneNode(true))
  mini.append(layer)
}
logo.append(mini)
let leaveTimer, pinned = false, closedAt = -Infinity
function paintSwatch(node,paint){
  node.dataset.paint = paint
  node.style.backgroundImage = 'url("art/logo/'+paint+'.png")'
}
function hideMenu(restoreFocus=false){
  clearTimeout(leaveTimer)
  if(menu.inert) return
  logo.setAttribute('aria-expanded','false')
  menu.inert = true
  document.body.classList.remove('menu-open')
  if(restoreFocus) logo.focus({preventScroll:true})
  pinned = false
}
function openMenu(){
  clearTimeout(leaveTimer)
  if(!menu.inert) return
  logo.setAttribute('aria-expanded','true')
  document.body.classList.add('menu-open')
  menu.inert = false
}
function leaveMenu(){
  clearTimeout(leaveTimer)
  if(!pinned) leaveTimer = setTimeout(()=>hideMenu(),170)
}
function menuOptions(){
  return [...menu.children].filter(button=>!button.hidden)
}
categories.forEach((category,index)=>{
  const choice = document.createElement('button')
  choice.innerHTML = '<span class="swatch" aria-hidden="true"></span>'+category.name+'<sup>'+category.works.length+'</sup>'
  paintSwatch(choice.firstChild,category.paint)
  choice.onclick = () => {
    current = category
    history.replaceState(null,'',paints[index].hash)
    hideMenu(true)
    show()
  }
  menu.append(choice)
})
logo.onpointerenter = e => {
  if(e.pointerType==='mouse' && performance.now()-closedAt>100) openMenu()
}
palette.onpointerleave = leaveMenu
logo.onclick = e => {
  if(pinned) return hideMenu()
  openMenu()
  pinned = true
  if(!e.detail) (menu.querySelector('[aria-pressed=true]:not([hidden])') || menuOptions()[0]).focus()
}
logo.onkeydown = e => {
  if(!['ArrowDown','ArrowUp'].includes(e.key)) return
  e.preventDefault()
  openMenu()
  pinned = true
  menuOptions().at(e.key==='ArrowDown' ? 0 : -1).focus()
}
palette.onpointerenter = () => clearTimeout(leaveTimer)
menu.onpointerenter = () => clearTimeout(leaveTimer)
menu.onkeydown = e => {
  const options = menuOptions()
  const i = options.indexOf(e.target), n = options.length
  const next = {ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1}[e.key]
  if(next!==undefined){
    e.preventDefault()
    options[next].focus()
  }
}
function outsideMenu(e){
  if(!menu.inert && !palette.contains(e.target)) hideMenu()
}
document.addEventListener('pointerdown',outsideMenu)
document.addEventListener('focusin',outsideMenu)
document.addEventListener('keydown',e=>{
  if(!menu.inert && e.key==='Escape') hideMenu(true)
})
window.addEventListener('resize',()=>hideMenu())
const banner = $('header')
let bannerY = 0, bannerOffset = 0
function positionBanner(offset){
  bannerOffset = offset
  banner.style.transform = offset ? `translateY(-${offset}px)` : ''
  grid.style.setProperty('--banner-offset',offset+'px')
}
function revealBanner(){
  bannerY = scrollY
  positionBanner(0)
}
banner.addEventListener('focusin',e=>{
  if(e.target.matches(':focus-visible')) revealBanner()
})
window.addEventListener('scroll',()=>{
  hideMenu()
  if(!entrance.hidden || modal.open) return
  // Clamp overscroll and keep only the travel within one banner height.
  const y = Math.max(0,Math.min(scrollY,root.scrollHeight-root.clientHeight))
  const offset = Math.max(0,Math.min(banner.offsetHeight,y,bannerOffset + y - bannerY))
  if(offset!==bannerOffset) positionBanner(offset)
  bannerY = y
},{passive:true})

function setView(next){
  cancelSettle()
  clearHover()
  view = next
  grid.className = view
  document.documentElement.classList.toggle('single-view',view==='single')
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
  const timing = {duration:460, easing:'cubic-bezier(.22,.72,.15,1)', fill:'both'}
  const frames = (small,large) => entering ? [small,large] : [large,small]
  const box = r => ({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})
  for(const {work,rect} of tiles){
    const tile = work.cloneNode(true)
    tile.querySelector('img').loading = 'eager'
    Object.assign(tile.style,box(rect))
    layer.append(tile)
    if(work!==active){
      tile.animate(frames({opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.92)'}),{
        ...timing,duration:entering?200:310,delay:entering?0:110
      })
      continue
    }
    tile.style.zIndex = 1
    const motion = tile.animate(frames(box(rect),box(singleRect)),timing)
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
  if(atTop) window.scrollTo(0,0)
  else active.scrollIntoView({block:entering?'start':'center',behavior:'instant'})
  revealBanner()
  if(reduced.matches || !active.querySelector('img').naturalWidth) return
  animateView(active,entering?tiles:visible(),entering?preview.getBoundingClientRect():before)
}

function show(){
  endViewMotion()
  lastSingle = null
  cancelSettle()
  clearHover()
  $('#collection').textContent = current.name
  paintSwatch($('#category .swatch'),current.paint)
  menu.firstElementChild.hidden = current===categories[0]
  categories.forEach((category,i)=>{
    menu.children[i].setAttribute('aria-pressed',current===category)
  })
  $('#count').textContent = current.works.length
  grid.replaceChildren(...current.works.map((work,i) => {
    const b = document.createElement('button')
    b.className = 'work'
    b.dataset.id = work.id
    b.style.setProperty('--ratio',work.width/work.height)
    b.setAttribute('aria-label',work.title)
    b.innerHTML = '<span class="frame"><span class="preview"><img width="'+work.width+'" height="'+work.height+'" loading="'+(i<6?'eager':'lazy')+'" src="art/'+work.id+'.jpg" alt=""></span>'+
      '<span class="caption"><span class="number">'+pad(i+1)+'.</span><span class="meta"><b></b></span></span></span>'
    b.querySelector('b').textContent = work.title
    b.onclick = () => detail(work)
    return b
  }))
  singleAnchor = grid.firstElementChild
  window.scrollTo(0,0)
  revealBanner()
}

// Touch uses native snapping. Keep wheel and trackpad scrolling free until
// momentum ends, so a small deliberate wheel movement can still turn a page.
const touchScroll = matchMedia('(pointer:coarse)')
let singleAnchor, wheelStart = null, settleTimer
function cancelSettle(){
  clearTimeout(settleTimer)
  wheelStart = null
}
function singlePage(){
  return scrollY / grid.firstElementChild.getBoundingClientRect().height
}
function scheduleSettle(){
  clearTimeout(settleTimer)
  settleTimer = setTimeout(settleSingle,75)
}
function settleSingle(){
  const start = wheelStart
  cancelSettle()
  if(view!=='single' || modal.open || touchScroll.matches) return
  const page = singlePage()
  let target = Math.round(page)
  const step = grid.firstElementChild.getBoundingClientRect().height
  if(target===start && Math.abs(page-start)>Math.min(65/step,.14)){
    target += Math.sign(page-start)
  }
  if(Math.abs(target-page)*step>1){
    grid.children[target]?.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'})
  }
}
window.addEventListener('wheel',e=>{
  if(!entrance.hidden || view!=='single' || modal.open || touchScroll.matches || e.ctrlKey || !e.deltaY || menu.contains(e.target)) return
  if(wheelStart===null){
    const page = singlePage()
    wheelStart = e.deltaY>0 ? Math.floor(page+.005) : Math.ceil(page-.005)
  }
  scheduleSettle()
},{passive:true})
let galleryWidth = innerWidth, galleryHeight = innerHeight
window.addEventListener('scroll',()=>{
  if(!entrance.hidden || view!=='single' || modal.open || touchScroll.matches ||
     galleryWidth!==innerWidth || galleryHeight!==innerHeight) return
  singleAnchor = grid.children[Math.round(singlePage())]
  scheduleSettle()
},{passive:true})
window.addEventListener('resize',()=>{
  galleryWidth = innerWidth
  galleryHeight = innerHeight
  if(!entrance.hidden || view!=='single' || modal.open || touchScroll.matches) return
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
  if(!mouse || view!=='grid' || modal.open || grid.classList.contains('scrolling')) return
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
  modal.querySelector('.wordmark').append(svg.cloneNode(true))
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

function detail(work){
  cancelSettle()
  clearHover()
  hideMenu()
  const image = $('#art-image')
  image.src = 'art/'+work.id+'.jpg'
  image.dataset.id = work.id
  image.alt = work.title
  $('#art-title').textContent = work.title
  $('#created').textContent = work.created || 'Not recorded'
  $('#materials').textContent = work.materials || 'Not recorded'
  $('#photographed').textContent = work.photographed || 'Not recorded'
  $('#description').textContent = work.description
  modal.showModal()
  modal.scrollTop = 0
}

async function dismiss(){
  if(modal.classList.contains('closing')) return
  modal.classList.add('closing')
  if(!reduced.matches){
    await modal.animate({opacity:[1,0]},{duration:200,easing:'ease-in'}).finished
  }
  // The palette occupies the same corner as Close. Don't trigger it on reveal.
  closedAt = performance.now()
  modal.close()
  modal.classList.remove('closing')
}
$('#close').onclick = dismiss
modal.oncancel = e => { e.preventDefault();dismiss() }

// Animate the whole board to the actual logo bounds, including on narrow screens.
let stopFlight
function route(animate=true){
  stopFlight?.()
  const category = categories[paints.findIndex(link=>link.hash===location.hash)]
  const opening = Boolean(category)
  const wasHome = root.classList.contains('landing')
  cancelSettle()
  endViewMotion()
  clearHover()
  hideMenu()
  document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close())
  entrance.hidden = false
  revealBanner()
  root.classList.remove('landing')
  if(opening){
    current = category
    setView(view)
    show()
  }

  function finish(){
    root.classList.remove('crossing')
    root.classList.toggle('landing',!opening)
    entrance.hidden = opening
    board.inert = false
    if(animate){
      const target = opening ? $('#browse') : paints[categories.indexOf(current)]
      target.focus({preventScroll:true})
    }
  }
  if(!animate || reduced.matches || wasHome!==opening) return finish()
  root.classList.add('crossing')
  board.inert = true
  const from = board.getBoundingClientRect(), to = mini.getBoundingClientRect()
  const small = 'translate('+(to.x-from.x)+'px,'+(to.y-from.y)+'px) scale('+(to.width/from.width)+')'
  const timing = {duration:760,easing:'cubic-bezier(.65,0,.18,1)',direction:opening?'normal':'reverse',fill:'both'}
  const backdrop = $('#landing-backdrop').animate([{opacity:1,offset:.15},{opacity:0}],timing)
  const lettering = $('#portfolio-title').animate([{opacity:1},{opacity:0,offset:.45},{opacity:0}],timing)
  const flight = board.animate([{transform:'none'},{transform:small}],timing)
  stopFlight = flight.onfinish = () => {
    flight.onfinish = stopFlight = null
    flight.cancel()
    lettering.cancel()
    backdrop.cancel()
    finish()
  }
}
$('#browse').onclick = () => {
  history.pushState(null,'',location.pathname+location.search)
  route()
}
window.addEventListener('hashchange',()=>route())
route(false)
