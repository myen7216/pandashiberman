// Each pass is a bowed stroke made of overlapping bristles. Keep their
// lengths and highlights fixed so the paint stays still behind the brush.
export function paintOver(colour, uncover, finish, reducedMotion){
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
  const paintMs = 460, wipeStart = paintMs + 50, wipeMs = 380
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
    if(elapsed>=wipeStart+wipeMs || reducedMotion.matches) stop()
    else frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)
  return stop
}


// Lift the brush free of the board so the landing page can wipe away behind it.
export function rollBrush(entrance, brush, finish){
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
