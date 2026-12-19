// Inspection is a second dialog so Back and Escape return to the same description.
export function setupInspector(showDialog,closeDialog){
  const viewer = document.querySelector('#viewer')
  const stage = viewer.querySelector('#stage')
  const image = viewer.querySelector('#enlarged')
  const fit = viewer.querySelector('#fit')
  const minus = viewer.querySelector('#minus')
  const plus = viewer.querySelector('#plus')
  const source = document.querySelector('#art-image')
  const pointers = new Map()
  const maxZoom = 8
  const clamp = (n,limit) => Math.max(-limit,Math.min(limit,n))
  let zoom, x, y, width, height, dragging, start

  function measure(){
    const ratio = source.naturalWidth / source.naturalHeight
    width = Math.min(stage.clientWidth, stage.clientHeight * ratio)
    height = width / ratio
    image.style.width = width+'px'
    image.style.height = height+'px'
  }

  function render(){
    // No empty space beyond an edge when the picture is larger than the stage.
    x = clamp(x,Math.max(0,(width*zoom-stage.clientWidth)/2))
    y = clamp(y,Math.max(0,(height*zoom-stage.clientHeight)/2))
    image.style.transform = 'translate('+x+'px,'+y+'px) scale('+zoom+')'
    stage.classList.toggle('zoomed',zoom>1)
    fit.textContent = Math.round(zoom*100)+'%'
    minus.disabled = zoom<=1
    plus.disabled = zoom>=maxZoom
  }

  // Pan and scale around the point beneath the mouse or the midpoint of a pinch.
  function change(next, origin={x:0,y:0}, destination=origin){
    next = Math.max(1,Math.min(maxZoom,next))
    x = destination.x - (origin.x-x)*next/zoom
    y = destination.y - (origin.y-y)*next/zoom
    zoom = next
    render()
  }
  function point(e){
    const rect = stage.getBoundingClientRect()
    return {x:e.clientX-rect.left-rect.width/2,y:e.clientY-rect.top-rect.height/2}
  }
  function gesture(){
    const [a,b] = pointers.values()
    if(!b) return {center:a,distance:1}
    return {
      center:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},
      distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))
    }
  }

  document.querySelector('#inspect').onclick = async () => {
    if(!source.naturalWidth || source.closest('dialog').classList.contains('closing')) return
    image.src = source.src
    image.alt = source.alt
    viewer.querySelector('#zoom-title').textContent = source.alt
    showDialog(viewer)
    measure()
    zoom = 1
    x = 0
    y = 0
    render()

    // Use the preview immediately and swap in original pixels once decoded.
    const id = source.dataset.id
    if(!['5960','5962','5968','5978','5972','5984','5987'].includes(id)){
      const original = new Image()
      original.src = source.dataset.original.replace('art/','art/large/')
      try {
        await original.decode()
        if(viewer.open && source.dataset.id===id) image.src = original.src
      } catch { /* The regular artwork remains available offline. */ }
    }
  }
  viewer.querySelector('#return').onclick = () => closeDialog(viewer)
  viewer.oncancel = e => { e.preventDefault();closeDialog(viewer) }
  viewer.onclose = () => {
    pointers.clear()
    image.removeAttribute('src')
  }
  new ResizeObserver(()=>{
    if(!viewer.open) return
    const previous = width
    measure()
    x *= width/previous
    y *= width/previous
    render()
  }).observe(stage)
  fit.onclick = () => change(1)
  minus.onclick = () => change(zoom/1.5)
  plus.onclick = () => change(zoom*1.5)
  stage.addEventListener('wheel',e=>{
    e.preventDefault()
    const delta = e.deltaY * (e.deltaMode ? 18 : 1)
    change(zoom*Math.exp(-delta*(e.ctrlKey ? .01 : .0025)),point(e))
  },{passive:false})
  stage.onpointerdown = e => {
    if(e.button!==0 || pointers.size>=2) return
    stage.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,point(e))
    start = point(e)
    dragging = pointers.size>1
  }
  stage.onpointermove = e => {
    if(!pointers.has(e.pointerId)) return
    const before = gesture()
    const pos = point(e)
    if(!dragging && Math.hypot(start.x-pos.x,start.y-pos.y)<4) return
    dragging = true
    pointers.set(e.pointerId,pos)
    const after = gesture()
    change(zoom*after.distance/before.distance,before.center,after.center)
  }
  stage.onpointercancel = stage.onlostpointercapture = stage.onpointerup = e => {
    if(!pointers.delete(e.pointerId)) return
    if(!dragging && e.type==='pointerup') change(zoom>=maxZoom?1:zoom*1.5,point(e))
  }
  viewer.onkeydown = e => {
    if(e.ctrlKey || e.metaKey || e.altKey) return
    switch(e.key){
      case '+': case '=': plus.click(); break
      case '-': minus.click(); break
      case '0': fit.click(); break
      case 'ArrowLeft': x+=60; break
      case 'ArrowRight': x-=60; break
      case 'ArrowUp': y+=60; break
      case 'ArrowDown': y-=60; break
      default: return
    }
    e.preventDefault()
    render()
  }
}
