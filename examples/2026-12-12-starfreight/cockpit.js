// Each layer paints in the same virtual 480 x 360 coordinate system.
function cockpit(f, art) {
  const {blue, ice, green, amber, white, phosphor, screen} = f.theme.palette
  const W = 480, H = 360, S = Math.min(W, H)
  const unit = Math.round(S * .0194 / 7)
  // Original instrument ROM. Five columns per glyph, low bit at the top.
  const rom = {
    A:'7e1111117e',B:'7f49494936',C:'3e41414122',D:'7f4141221c',E:'7f49494941',
    F:'7f09090901',G:'3e41495172',H:'7f0808087f',I:'00417f4100',J:'2040413f01',
    K:'7f08142241',L:'7f40404040',M:'7f020c027f',N:'7f0408107f',O:'3e4141413e',
    P:'7f09090906',Q:'3e4151215e',R:'7f09192946',S:'2649494932',T:'01017f0101',
    U:'3f4040403f',V:'1f2040201f',W:'7f2018207f',X:'6314081463',Y:'0708700807',Z:'6151494543',
    0:'3e5149453e',1:'00427f4000',2:'6251494946',3:'2241494936',4:'1814127f10',
    5:'2745454539',6:'3e49494932',7:'0161190503',8:'3649494936',9:'264949493e',
    '%':'2313086462','/':'6010080403','-':'0808080808','.':'0060600000','+':'08083e0808','>':'0041221408',
    '<':'0008142241','[':'007f414100',']':'0041417f00',':':'0036360000'
  }
  let c
  function box(x,y,w,h,color) {
    c.fillStyle = color
    c.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function label(str,x,y,color=green,size=unit,align='left') {
    const length = (String(str).length * 6 - 1) * size
    if (align === 'right') x -= length
    if (align === 'center') x -= Math.floor(length/2)
    for (const ch of String(str)) {
      const columns = rom[ch]?.match(/../g) ?? []
      columns.forEach((col,i) => {
        for (let j=0;j<7;j++) if (parseInt(col,16) & (1<<j)) box(x+i*size,y+j*size,size,size,color)
      })
      x += size*6
    }
  }
  function line(x,y,u,v,color,r=0) {
    const n = Math.ceil(Math.max(Math.abs(u-x), Math.abs(v-y))) || 1
    for (let i=0;i<=n;i++) box(x+(u-x)*i/n-r,y+(v-y)*i/n-r,1+2*r,1+2*r,color)
  }
  function ring(x,y,rx,ry,col) {
    for (let a=0;a<6.29;a+=.5/rx) box(x+rx*Math.cos(a),y+ry*Math.sin(a),1,1,col)
  }
  const state = {score:f.score, cash:f.credits, cargo:[...f.cargo], port:0, selected:0,
    target:0, route:null, display:f.centerDisplay, trading:false, firing:true, message:'', alternate:false}
  const current = () => f.encounters[state.target]
  const dock = () => f.ports[state.port]
  const total = () => state.cargo.reduce((a,b)=>a+b,0)
  function sprite(id,x,y,w,flip=false) {
    const img = art[id], h = Math.round(w*img.height/img.width)
    c.save()
    c.translate(x,y)
    if (flip) c.scale(-1,1)
    c.drawImage(img,-Math.round(w/2),-Math.round(h/2),w,h)
    c.restore()
  }
  function flight() {
    if (state.route) return c.drawImage(art[state.route],0,-12,W,270)
    if (state.trading) return sprite('station',166,137,182)
    const {craft,aim,wing,width} = current()
    sprite(craft,...wing,47,true)
    sprite(craft,wing[0]+(wing[0]>240?34:25),wing[1]-27,25,true)
    sprite(craft,...aim,width)
  }
  function shots() {
    if (state.route || state.trading || !state.firing) return
    const {aim:[x,y]} = current()
    const pulse = weaponName()==='PULSE'
    const col = pulse ? amber : blue
    for (const side of [-1,1]) {
      const sx=240+side*188, sy=253, end=x+side*21, ey=y+12
      for (const [a,b] of pulse ? [[0,.35],[.47,.67],[.78,.9],[.955,1]] : [[0,1]]) {
        const pos = t => [sx+(end-sx)*t,sy+(ey-sy)*t]
        const path = [...pos(a),...pos(b)]
        line(...path,col+'21',5)
        line(...path,col+'60',3)
        line(...path,col,1)
        line(...path,white)
      }
      for (let i=0;i<13;i++) {
        const dx=Math.cos(i*2.4), dy=Math.sin(i*2.4)
        const d=4+(i*13)%12
        line(end+dx*d*.5,ey+dy*d*.5,end+dx*d,ey+dy*d,i%3 ? col : white)
      }
      for(let i=6;i>=1;i--) ring(end,ey,i,i,i>3?col+'85':white)
      line(end-14,ey,end+14,ey,white)
      line(end,ey-10,end,ey+10,white)
    }
  }
  function guidance(route) {
    const docking=state.route==='docking'
    const [x,y]=route.aim
    const readout=(title,value,left,color)=>{
      box(left-4,18,92,33,'#010b19df')
      label(title,left,22,ice)
      label(value,left,33,color,2)
    }
    readout(docking?dock().name+' BAY '+route.bay:'VELOCITY',route.speed+' M/S',67,green)
    readout(docking?'TO BERTH':'NEAREST ROCK',route.range+' M',339,amber)
    // A flight director marks the safe path. Amber corners mark nearby rocks.
    for (const [u,v,r] of route.hazards??[]) {
      for (const a of [-1,1]) for (const b of [-1,1]) {
        line(u+a*r,v+b*r,u+a*(r-6),v+b*r,amber)
        line(u+a*r,v+b*r,u+a*r,v+b*(r-6),amber)
      }
    }
    for (const side of [-1,1]) {
      line(x+side*6,y,x+side*18,y,green)
      line(x+side*18,y,x+side*18,y-4,green)
      if (docking) {
        for (let i=0;i<4;i++) {
          const u=x+side*(27+i*9),v=y+17+i*10
          line(u,v,u+side*5,v+5,green)
          line(u,v,u+side*8,v,green)
        }
      } else {
        for (let i=0;i<3;i++) {
          const u=x+side*(31+i*9)
          line(u,y,u+side*5,y-5,green)
          line(u,y,u+side*5,y+5,green)
        }
      }
    }
    ring(x,y,4,4,green)
    const status=docking?'CLEARED TO DOCK':'PROXIMITY ALERT'
    box(179,190,122,17,'#010b19ed')
    label(status,240,195,docking?green:amber,1,'center')
  }
  function sight() {
    if (state.route) return guidance(f.routes[state.route])
    label('SCORE',67,22,ice)
    label(String(state.score).padStart(6,'0'),67,33,green,2)
    label('CREDITS',414,22,ice,1,'right')
    label(String(state.cash).padStart(5,'0'),414,33,amber,2,'right')
    const center = (msg,y,color) => label(msg,240,y,color,1,'center')
    for (let i=-15;i<=15;i++) box(240+i*5,34,1,i%5?3:7,green)
    for (let i=-2;i<=2;i++) label(120+i*5,240+i*25,22,i?ice:green,1,'center')
    for (let j=0;j<5;j++) box(240-j,41+j,1+j*2,1,amber)
    if (state.trading) return market()
    const {aim:[x,y],width,name,range} = current()
    const r = Math.round(width*.47), h=Math.round(width*.31)
    for (const a of [-1,1]) for (const b of [-1,1]) {
      const u=x+a*r,v=y+b*h
      line(u,v,u-a*11,v,green)
      line(u,v,u,v-b*9,green)
    }
    label(name+'  '+range+' M',x,y-h-13,amber,1,'center')
    for (const side of [-1,1]) {
      line(x+side*9,y,x+side*17,y,green)
      line(x,y+side*7,x,y+side*11,green)
      for(let i=-5;i<=5;i++) {
        const u=240+side*162,v=126+i*10
        line(u,v,u-side*(i%5?4:10),v,green)
      }
    }
    box(x-1,y-1,3,3,green)
    center(state.message || 'TARGET LOCK',184,green)
    center('[W] '+weaponName()+'   [T] TRADE',201,ice)
  }
  function market() {
    const x=265, y=66
    box(x,y,146,127,'#00131df5')
    box(x,y,146,1,blue)
    box(x,y+126,146,1,blue)
    label(dock().name+' EXCHANGE',x+8,74,green)
    label('CR',x+94,89,ice,1,'right')
    label('HOLD',x+137,89,ice,1,'right')
    f.goods.forEach((g,i)=>{
      const row=103+i*15, active=state.selected===i
      if (active) box(x+4,row-3,138,13,phosphor)
      label((active?'> ':'  ')+g,x+7,row,active?green:ice)
      label(dock().prices[i],x+94,row,amber,1,'right')
      label(state.cargo[i],x+131,row,green,1,'right')
    })
    label(state.message || 'SELECT CARGO',x+8,149,white)
    label('[B] BUY    [S] SELL',x+8,165,amber)
    label('[J] JUMP   [T] LAUNCH',x+8,179,ice)
  }
  // The two side CRTs are angled in the shell artwork. Rotate their pixel grids
  // together and keep the central radar horizontal.
  const panel = document.createElement('canvas')
  panel.width=74
  panel.height=54
  function monitor(side,draw) {
    const main=c
    c=panel.getContext('2d')
    box(0,0,74,54,screen)
    draw()
    c=main
    c.save()
    c.translate(240+side*129,286)
    // Shear by whole columns to keep one-pixel stems intact.
    for (let i=0;i<74;i++) {
      const offset=Math.round((i-37)*side*.119)
      c.drawImage(panel,i,0,1,54,i-37,-27+offset,1,54)
    }
    c.restore()
  }
  function weaponName() {
    if (!state.alternate) return current().weapon
    return current().weapon==='PULSE'?'ION':'PULSE'
  }
  function controls() {
    monitor(-1,()=>{
      for (const [i,name] of ['SHIELD','DRIVE'].entries()) {
        const y=2+17*i
        label(name,2,y,ice)
        const value=i?f.drive:f.shield
        label(value,72,y,green,1,'right')
        for(let k=0;k<14;k++) box(2+k*5,y+9,4,4,k>=Math.round(value*14/100)?phosphor:i?blue:green)
      }
      if (state.route) return label(state.route==='docking'?'AUTO DOCK':'NAV ASSIST',2,41,amber)
      label(state.trading?'DOCKED':weaponName(),2,41,amber)
      label(state.trading?dock().name:'[C]',72,41,ice,1,'right')
    })
    monitor(1,()=>{
      label('HOLD',2,2,ice)
      label(total()+'/'+f.capacity,72,2,green,1,'right')
      box(1,12,71,1,phosphor)
      label(f.goods[state.selected],2,17,green)
      label('X'+state.cargo[state.selected],72,17,ice,1,'right')
      label(dock().prices[state.selected]+' CR',2,29,amber)
      label(dock().name,72,29,ice,1,'right')
      label(state.trading?'[T] LAUNCH':'[T] TRADE',2,43,green)
    })
  }
  function instruments() {
    box(200,242,80,57,screen)
    if (state.display==='cargo') {
      label('MANIFEST',240,245,ice,1,'center')
      f.goods.forEach((g,i)=>{
        label(g,204,260+i*13,green)
        label(state.cargo[i],276,260+i*13,amber,1,'right')
      })
      return
    }
    if (state.route==='docking') {
      label('ALIGNMENT',240,244,ice,1,'center')
      for (const r of [7,15]) ring(240,270,r,r,phosphor)
      line(214,270,266,270,green)
      line(240,255,240,285,green)
      ring(240,270,4,4,white)
      label('ON AXIS',240,290,green,1,'center')
      return
    }
    for(let i=1;i<=3;i++) ring(240,270,12*i,6*i,phosphor)
    line(204,270,276,270,phosphor)
    line(240,251,240,289,phosphor)
    line(216,257,264,283,phosphor)
    line(216,283,264,257,phosphor)
    for (let i=0;i<5;i++) box(240-i,267+i,1+2*i,1,green)
    if (state.route==='asteroids') {
      label('BELT SCAN',240,244,ice,1,'center')
      for (const [u,v] of f.routes.asteroids.hazards)
        box(239+Math.round((u-240)/4),269+Math.round((v-135)/3),3,3,amber)
      label('EVADE',240,290,amber,1,'center')
      return
    }
    for (const [x,y,h] of state.trading?[[240,261,6]]:[[245,263,9],[266,267,6],[255,279,5]]) {
      line(x,y,x,y-h,state.trading?green:amber)
      box(x-2,y-h-1,5,3,state.trading?green:amber)
    }
    label(state.trading?'PORT LINK':'RADAR',240,244,ice,1,'center')
    label(state.trading?dock().name:'3 HOSTILES',240,290,state.trading?green:amber,1,'center')
  }
  const painters = {
    space:()=>c.drawImage(art.space,0,0,W,H), flight, shots, sight,
    shell:()=>c.drawImage(art.shell,0,0,W,H), console:controls, instruments
  }
  function paint(id) {
    const layer=document.createElement('canvas')
    layer.width=W
    layer.height=H
    c=layer.getContext('2d')
    c.imageSmoothingEnabled=false
    painters[id]()
    const output=document.createElement('canvas')
    output.width=W*2
    output.height=H*2
    const ctx=output.getContext('2d')
    ctx.imageSmoothingEnabled=false
    ctx.drawImage(layer,0,0,W*2,H*2)
    return output.toDataURL()
  }
  function act(key) {
    const s=state
    s.message=''
    if (key==='r') s.display=s.display==='cargo'?'radar':'cargo'
    else if (['a','d','f','t'].includes(key)) {
      s.route=key==='a'?'asteroids':key==='d'?'docking':null
      s.trading=key==='t' && !s.trading
    }
    else if (s.trading) {
      const i=s.selected, price=dock().prices[i]
      if (key==='j') s.port=(s.port+1)%f.ports.length
      if (key==='ArrowUp' || key==='ArrowDown') s.selected=(i+f.goods.length+(key==='ArrowUp'?-1:1))%f.goods.length
      if (key==='b' || key==='s') {
        const n=key==='b'?1:-1
        if (n>0 && total()>=f.capacity) s.message='HOLD FULL'
        else if (n>0 && s.cash<price) s.message='LOW CREDIT'
        else if (n<0 && !s.cargo[i]) s.message='NO STOCK'
        else {
          s.cargo[i]+=n
          s.cash-=price*n
          s.message=(n>0?'BOUGHT ':'SOLD ')+f.goods[i]
        }
      }
    } else if (key==='w') {
      s.alternate=!s.alternate
      s.firing=true
    } else if (key==='c') {
      s.alternate=false
      s.target=(s.target+1)%f.encounters.length
      s.firing=true
    } else if (key===' ') {
      s.firing=true
      s.score+=current().points
      s.message='HIT +'+current().points
    }
  }
  // Draw live frames directly without encoding each layer as a PNG.
  function graphics(context) {
    c=context
    c.imageSmoothingEnabled=false
    return {art,box,label,line,ring,monitor,sprite}
  }
  return {state,paint,act,graphics}
}

async function loadCockpit(f) {
  const art={}
  await Promise.all(Object.entries(f.assets).map(async ([id,src])=>{
    const img=new Image()
    img.src=src
    await img.decode()
    art[id]=img
  }))
  return cockpit(f,art)
}
