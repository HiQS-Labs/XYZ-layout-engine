const ready=loadCockpit(fixture).then(game=>{
  const nav=document.querySelector('nav')
  const stage=document.querySelector('#canvas')
  const trade=[['ArrowUp','↑'],['ArrowDown','↓'],['b','B Buy'],['s','S Sell'],['j','J Jump'],['t','T Launch']]
  const flight=[[' ','Space Fire'],['c','C Target'],['w','W Weapon'],['t','T Trade']]
  for (const keys of [trade,flight]) keys.push(['r','R Display'])
  let timer
  function draw() {
    for (const id of fixture.layers) {
      const img=document.getElementById(id)
      if (img.src && (id==='space' || id==='shell')) continue
      img.src=game.paint(id)
    }
  }
  function buttons() {
    nav.replaceChildren()
    for(const [key,text] of game.state.trading?trade:flight) {
      const button=document.createElement('button')
      button.textContent=text
      button.onclick=()=>send(key)
      nav.append(button)
    }
  }
  function send(key) {
    clearTimeout(timer)
    game.act(key)
    if(key==='t') buttons()
    draw()
    if(key===' ') timer=setTimeout(()=>{
      game.state.firing=false
      game.state.message=''
      draw()
    },320)
  }
  document.addEventListener('keydown',e=>{
    const key=e.key.length===1?e.key.toLowerCase():e.key
    if(!(game.state.trading?trade:flight).some(([k])=>k===key)) return
    e.preventDefault()
    if(!e.repeat) send(key)
  })
  stage.onclick=e=>{
    const r=stage.getBoundingClientRect()
    const x=(e.clientX-r.left)*480/r.width, y=(e.clientY-r.top)*360/r.height
    if(y>=197 && y<213 && x>190 && x<290 && !game.state.trading) return send(x<240?'w':'t')
    if(x>195 && x<285 && y>238 && y<305) return send('r')
    if(x>320 && y>250) return send('t')
    if(!game.state.trading) return send(y>250 && x<155?'c':y<240?' ':'')
    if(x<265 || x>411 || y<99 || y>192) return
    if(y<144) {
      game.state.selected=Math.floor((y-99)/15)
      send('')
    } else if(y>=160) send(y<175?(x<330?'b':'s'):(x<330?'j':'t'))
  }
  buttons()
  draw()
  return game
})
