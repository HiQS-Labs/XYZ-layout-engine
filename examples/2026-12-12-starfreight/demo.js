// Arcade attract mode. Everything, including particle ages, is a function of
// elapsed seconds so a missed frame never delays a hit or extends the loop.
const duration=30
const {sin,cos,PI,round,hypot}=Math
const clamp=x=>Math.min(1,Math.max(0,x))
function ease(a,b,t) {
  const u=clamp((t-a)/(b-a))
  return u*u*(3-2*u)
}
function randomStream(seed) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

// Bake a small set of lit, cratered relief sprites once. Each sample is
// shaded from the surface normal before quantization to the cockpit palette.
function boulder(rand) {
  const size=96, rock=document.createElement('canvas')
  rock.width=rock.height=size
  const g=rock.getContext('2d'), pixels=g.createImageData(size,size)
  const z=new Float32Array(size*size)
  const phase=rand()*6.28, tilt=rand()*.4-.2
  const pits=Array.from({length:13},()=>[rand()*1.6-.8,rand()*1.6-.8,.07+rand()*.21])
  for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
    const u=(x-48)/40, v=(y-48)/35+tilt*u, a=Math.atan2(v,u)
    const r=1+Math.min(1,u*u+v*v)*(.1*sin(3*a+phase)+.07*cos(5*a-phase)+.04*sin(11*a))+rand()*.015
    const h=r*r-u*u-v*v
    if (h<=0) continue
    let height=Math.sqrt(h)+.067*sin(9*u+phase)*cos(10*v)+.025*sin(23*v+14*u)+rand()*.019
    for (const [cx,cy,radius] of pits) {
      const d=hypot(u-cx,v-cy)/radius
      if (d<1.2) height+=radius*(d<1?d*d*.65-.55:(1.2-d)*.5)
    }
    z[x+y*size]=height
  }
  for (let i=0;i<z.length;i++) {
    if (!z[i]) continue
    const nx=(z[i-1]-z[i+1])*18, ny=(z[i-size]-z[i+size])*18
    const light=Math.max(0,(.56*nx-.76*ny+.23)/hypot(nx,ny,1))
    const n=Math.floor(light*7)/7, rim=Math.max(0,1-z[i]*2)
    pixels.data.set([25+195*n+8*rim,29+142*n+65*rim,47+81*n+97*rim,255],i*4)
  }
  g.putImageData(pixels,0,0)
  return rock
}

function flightDemo(game) {
  const c=document.querySelector('canvas').getContext('2d',{alpha:false})
  const {art,box,label,line,ring,monitor,sprite}=game.graphics(c)
  const {green,ice,blue,amber,white,screen,phosphor}=fixture.theme.palette
  const rand=randomStream(31415)
  const rocks=Array.from({length:7},()=>boulder(rand))
  const stars=Array.from({length:820},(_,i)=>({
    x:rand()*15-7.5,y:rand()*9-4.5,z:rand()*8,speed:[.46,1.22,2.35][i%3]
  }))
  const burst=Array.from({length:74},()=>[rand()*2*PI,12+rand()*95,rand()*.55+.24])
  const center=(str,y,col=green,size=1)=>label(str,240,y,col,size,'center')
  const aim=(x,y,col)=>{
    ring(x,y,5,5,col)
    for(const side of [-1,1]) {
      line(x+side*8,y,x+side*17,y,col)
      line(x,y+side*8,x,y+side*11,col)
    }
  }
  function brackets(x,y,r,col) {
    for(const a of [-1,1]) for(const b of [-1,1]) {
      const u=x+a*r,v=y+b*r*.68
      line(u,v,u-a*8,v,col)
      line(u,v,u,v-b*6,col)
    }
  }
  // Perspective projection. Depth is remaining flight time to an object.
  const pathX=t=>.6*sin(t*1.9)*ease(11,14,t)*ease(21,19,t)
  const pathY=t=>.23*sin(t*2.5)*ease(11,14,t)*ease(21,19,t)
  const belt=Array.from({length:132},(_,i)=>{
    const pass=13+i/18.8, a=rand()*PI*2
    const radius=i%8===0?.56:1.15+rand()*4.4
    return {pass,x:pathX(pass)+radius*cos(a),y:pathY(pass)+radius*sin(a)*.7,
      size:i%8===0?.31:.12+rand()*.65,spin:rand()-.5,rock:rocks[i%rocks.length]}
  }).reverse()

  // Intersect each projected path once at the front of the shield. These
  // times stay valid even when playback jumps over the exact contact frame.
  const impacts=[]
  const shieldDepth=.38
  for (const rock of belt) {
    const time=rock.pass-shieldDepth
    const dx=rock.x-pathX(time),dy=rock.y-pathY(time)
    if (hypot(dx,dy)>.07+rock.size*.39) continue
    rock.impact={time,x:240+235*dx/shieldDepth,y:123+235*dy/shieldDepth,
      source:'ASTEROID',damage:round(rock.size*52)}
    impacts.push(rock.impact)
  }

  // Swap the world while the tunnel fills the canopy. Opening the far end
  // reveals the actual moving destination, including its parallax and radar.
  const jumps=[
    {start:11.4,exit:12.5,end:13.4,name:'BELT',color:blue},
    {start:18.15,exit:19.45,end:20.55,name:fixture.ports[0].name,color:green}
  ]
  const [beltJump,portJump]=jumps
  const progress=(jump,t)=>(t-jump.start)/(jump.end-jump.start)

  function warp(jump,t) {
    const u=progress(jump,t), color=jump.color
    const engaged=ease(0,.24,u)
    const opening=300*ease(jump.exit,jump.end,t)**2
    const spin=(jump===beltJump?1:-1)*u
    c.save()
    c.translate(240,123)
    // The aperture expands beyond the corners before the overlay is removed.
    c.beginPath()
    c.rect(-240,-123,480,360)
    c.moveTo(opening,0)
    c.arc(0,0,opening,0,2*PI)
    c.clip('evenodd')
    c.globalAlpha=engaged
    box(-240,-123,480,360,'#030922')
    // Stepped light falloff keeps the throat luminous on the pixel grid.
    for (let i=5;i>0;i--) {
      c.fillStyle=color+'1a'
      c.beginPath()
      c.arc(0,0,opening+10+i*i*3,0,2*PI)
      c.fill()
    }
    const travel=2.2*u*u+u*.35
    // Project concentric bands and star trails from a common vanishing point.
    for(let i=0;i<9;i++) {
      const phase=(i/9+travel*.56)%1
      const r=round(10+285*phase**3)
      if (r<opening) continue
      c.globalAlpha=engaged*(1-phase)*.68
      ring(0,0,r,r,color)
      ring(0,0,r+2,r+2,color+'77')
    }
    c.globalAlpha=engaged
    for(let i=0;i<330;i++) {
      const star=stars[i]
      const a=star.x*PI+spin*.42
      const phase=(star.z/8+travel*(.5+star.speed*.21))%1
      const r=11+340*phase**3
      const tail=r*(1-engaged*(.24+.11*star.speed))
      const dx=cos(a),dy=sin(a)
      if(r<opening || Math.abs(tail*dx)>241 || Math.abs(tail*dy)>238) continue
      const streak=i%5===0?ice:i%3===0?color:color+'85'
      if(i%6===0) line(dx*tail,dy*tail,dx*r,dy*r,color+'45',1)
      line(dx*tail,dy*tail,dx*r,dy*r,streak)
      if(i%5===0) box(dx*r-1,dy*r-1,2,2,white)
    }
    const rim=round(Math.max(10,opening))
    for(let i=0;i<6;i++) ring(0,0,rim+i,rim+i,i<2?ice:color)
    c.restore()
  }

  function sky(t) {
    const x=-35-5*t+8*sin(.8*t), y=-86+10*sin(.7*t)
    box(-200,-200,900,700,'#020515')
    // The belt lies in open space. The planet returns on the station side.
    const sector=t<beltJump.exit?'origin':t<portJump.exit?'belt':'port'
    if (sector==='origin') c.drawImage(art.space,round(x),round(y),720,540)
    if (sector==='port') {
      c.save()
      c.translate(480,0)
      c.scale(-1,1)
      c.drawImage(art.space,-72,-45,580,435)
      c.restore()
    }
    // Stars at different depths spread outward. Mask the opaque planet.
    const cx=240+sin(t*1.2)*22,cy=123+cos(t*1.5)*9
    for (const star of stars) {
      const z=8-(star.z+t*star.speed)%8
      const u=235*(star.x-pathX(t))/z,v=235*(star.y-pathY(t))/z
      const px=cx+u,py=cy+v
      if (px< -60||px>540||py< -65||py>325) continue
      if (sector==='origin' && (px-x+15)**2+(py-y-271)**2<196**2) continue
      if (sector==='port' && (px-564)**2+(py-173)**2<158**2) continue
      const trail=Math.min(.1,.014*star.speed/z)
      line(px,py,px-u*trail,py-v*trail,z<1.7?white:z<4?ice:'#5175a8')
    }
  }

  function debris(t,contacts) {
    for (const o of belt) {
      if (o.impact && t>=o.impact.time) continue
      const z=o.pass-t
      if (z<.07 || z>7) continue
      const k=235/z, x=240+(o.x-pathX(t))*k, y=123+(o.y-pathY(t))*k
      const w=round(o.size*k)
      if (x< -w||x>480+w||y< -w||y>300+w) continue
      c.save()
      c.globalAlpha=ease(7,5,z)
      c.translate(round(x),round(y))
      c.rotate(o.spin*(t-o.pass))
      c.drawImage(o.rock,-w/2,-w/2,w,w)
      c.restore()
      if(w>48 && x>45 && x<435 && y>54 && y<192) {
        brackets(x,y,w*.46,amber)
        contacts.push([x,y])
      }
    }
  }

  const encounters=[
    {start:3,end:5.85,side:1,kind:1,flyby:true,fire:4.18,hit:[326,148]},
    {start:3.45,end:7.45,side:-1,kind:0,fire:5.55,hit:[122,91]},
    {start:6.7,end:10.85,side:1,kind:1,fire:8.55,hit:[308,164]}
  ]
  function position({start,end,side,flyby},t) {
    const u=clamp((t-start)/(end-start))
    const x=240+side*(flyby?(-76+285*u**5):((1-u)*179+52*sin(7*u)))
    const y=123+side*36*sin(5*u+1)+(flyby?95*u**5:0)
    return {u,x,y}
  }

  const plasma='#ff426c'
  const bolts=encounters.map(enemy=>{
    const [x,y]=enemy.hit
    const impact={time:enemy.fire+.85,x,y,source:'PLASMA',damage:10}
    impacts.push(impact)
    return {origin:position(enemy,enemy.fire),fire:enemy.fire,impact}
  })
  impacts.sort((a,b)=>a.time-b.time)

  function returnFire(t) {
    for(const {origin,fire,impact} of bolts) {
      if(t<fire || t>=impact.time) continue
      const u=(t-fire)/(impact.time-fire)
      // Accelerate across the view as the bolt gets closer.
      const d=u/(2-u),r=round(2+8*d)
      const dx=impact.x-origin.x,dy=impact.y-origin.y
      const x=origin.x+dx*d,y=origin.y+dy*d
      const tail=Math.min(d,.15+.19*d)
      for(const [color,width] of [[plasma+'44',r],[plasma,round(r*.55)],[white,1]])
        line(x-dx*tail,y-dy*tail,x,y,color,width)
      ring(x,y,r+2,r+2,plasma)
      ring(x,y,r,r,white)
    }
  }

  function shieldBurst(hit,age) {
    c.save()
    c.translate(round(hit.x),round(hit.y))
    c.globalAlpha=1-ease(.03,.56,age)
    const radius=round(11+160*Math.sqrt(age))
    ring(0,0,radius,radius,ice)
    ring(0,0,radius+4,radius+4,blue)
    for(const [a,v,life] of burst) {
      const r=v*Math.sqrt(age)*1.8,x=cos(a)*r,y=sin(a)*r
      if(age>life) continue
      if(hit.source==='ASTEROID' && v>52) {
        const w=round(24*(1-age/life))
        c.drawImage(rocks[round(v)%rocks.length],x-w/2,y-w/2,w,w)
      } else line(.74*x,.74*y,x,y,v>60?ice:blue)
    }
    c.restore()
  }

  function explosion(x,y,age) {
    if (age<0 || age>.8) return
    c.save()
    c.translate(round(x),round(y))
    c.globalAlpha=1-ease(.07,.8,age)
    const radius=round(8+68*Math.sqrt(age))
    ring(0,0,radius,radius*.78,amber)
    for (const [a,v,life] of burst) {
      if (age>life) continue
      const r=v*Math.sqrt(age),w=round(1+5*(1-age/life))
      const u=r*cos(a),s=r*sin(a)
      line(u*.68,s*.68,u,s,age<life*.55?amber:'#dc531547',w>3?1:0)
      if (v<43) {
        for (let j=-w;j<=w;j++) {
          const span=round(Math.sqrt(w*w-j*j))
          box(u-span,s+j,2*span+1,1,age<life*.4?white:amber)
        }
      } else box(u,s,2,2,white)
    }
    c.restore()
  }

  function dogfight(t,contacts) {
    for (const enemy of encounters) {
      const {start,end,side,kind,flyby}=enemy
      if (t<start || t>end+.8) continue
      const e=fixture.encounters[kind]
      const {u,x,y}=position(enemy,t), age=t-end
      const w=e.width/(1+3.7*(1-u))
      if (age>=0) {
        if(!flyby) explosion(x,y,age)
        continue
      }
      contacts.push([x,y])
      c.save()
      c.translate(x,y)
      c.rotate(side*(.35*cos(u*7)-.18))
      sprite(e.craft,0,0,round(flyby?w*(1+u**4):w),side<0)
      c.restore()
      if(flyby || u<.29) continue
      const lock=ease(.3,.69,u)
      const tx=240+(x-240)*lock,ty=123+(y-123)*lock
      aim(tx,ty,green)
      brackets(x,y,w*.52+3,lock===1?green:amber)
      const tag=e.name+' '+round(900-790*u)+' M'
      box(x-40,y-w*.37-18,80,13,'#010b19c0')
      label(tag,x,y-w*.37-15,ice,1,'center')
      if (u<.64) continue
      const pulse=e.weapon==='PULSE'
      const color=pulse?amber:blue
      for(const side of [-1,1]) {
        const sx=240+side*201,sy=260
        const point=d=>[sx+(tx-sx)*d,sy+(ty-sy)*d]
        for(let i=0;i<(pulse?4:1);i++) {
          const d=pulse?(i+((t*8)%1))/4:0
          const beam=[...point(d),...point(pulse?Math.min(1,d+.145):1)]
          line(...beam,color+'55',3)
          line(...beam,color,1)
          line(...beam,white)
        }
      }
      const spark=5+round(4*sin(49*t))
      line(tx-spark,ty,tx+spark,ty,white,1)
      line(tx,ty-spark,tx,ty+spark,white,1)
    }
  }

  function approach(t,contacts) {
    // Line up on the green bay below the station hub, then transition to
    // the near-field hangar view as the entrance fills the windshield.
    const align=ease(portJump.exit,23.9,t)
    const w=round(196/Math.max(.17,24.65-t))
    const drift=sin(PI*align)
    const x=240+drift*48,y=123-drift*20
    if(t<24.85) {
      c.save()
      sprite('station',x,y-w*.046,w)
      c.restore()
      contacts.push([x,y])
      if(t>portJump.end && t<23.7) {
        brackets(x,y,Math.min(72,w*.5),green)
        label(fixture.ports[0].name+'  '+round((24.65-t)*192)+' M',x,y-Math.min(70,w*.36)-13,ice,1,'center')
      }
    }
    if(t<22.7) return
    // The near texture starts inside the station's airlock. Reveal the
    // surrounding hull only after the entrance has grown across the hub.
    const progress=ease(24.85,28.55,t)
    const opening=ease(23.65,24.85,t)
    const scale=(.04+opening**3*.96)/(1-.65*progress)
    c.save()
    c.translate(x,y)
    c.scale(scale,scale)
    if(t<24.85) {
      const r=111+175*ease(24.5,24.85,t)
      c.beginPath()
      for (let i=0;i<8;i++) {
        const a=(i+.5)*PI/4
        c.lineTo(r*cos(a),r*sin(a))
      }
      c.clip()
    }
    c.drawImage(art.docking,-240,-135,480,270)
    c.restore()
    if(t<24.85) return
    if(t>28) {
      const offset=round(96*ease(28,28.55,t))
      for (const side of [-1,1]) {
        const edge=240+side*(215-offset)
        for (let i=0;i<5;i++) {
          const u=edge+side*i*22
          box(u-12,112,24,21,'#071121')
          box(u-10,114,20,16,'#28476a')
          box(u-10,114,20,2,ice)
          box(u-6,120,12,6,amber)
        }
        box(edge-7,101,14,43,'#071121')
        box(edge-5,103,10,39,'#49668a')
        box(edge-3,110,6,25,t>=28.55?green:amber)
      }
    }
    aim(240,123,green)
    for(let j=0;j<5;j++) {
      const u=(j+((progress*11)%1))/5
      const r=18+u*u*68,v=139+u*u*77
      for(const side of [-1,1]) line(240+side*r,v,240+side*(r+6),v,green,1)
    }
  }

  function panel(t,contacts,speed,mode,shield,hit,jump) {
    c.drawImage(art.shell,0,0)
    monitor(-1,()=>{
      for(const [i,name,value] of [[0,'SHIELD',shield],[1,'DRIVE',Math.min(99,round(speed/3))]]) {
        const y=3+i*17
        label(name,2,y,ice)
        const color=i?blue:shield<=30?plasma:shield<=55?amber:green
        label(value,72,y,i?green:color,1,'right')
        for(let j=0;j<14;j++) {
          const lost=!i && hit && j<round((shield+hit.damage)*.14)
          box(2+5*j,y+9,4,4,j<round(value*.14)?color:lost?plasma:phosphor)
        }
      }
      label(t<24.85?'HOLD  '+fixture.cargo.reduce((a,b)=>a+b,0)+'/'+fixture.capacity:speed+' M/S',2,42,amber)
    })
    monitor(1,()=>{
      label('DESTINATION',2,3,ice)
      label(t<portJump.start?beltJump.name:portJump.name,2,15,green,2)
      label(t<portJump.start?'ASTEROIDS':'BAY '+fixture.routes.docking.bay,2,34,ice)
      label(mode,2,45,amber)
    })
    box(200,242,80,57,screen)
    if (jump) {
      const u=progress(jump,t)
      center('WARP DRIVE',246,ice)
      center(round(100*u)+'%',260,jump.color,2)
      for(let j=0;j<14;j++) box(206+j*5,282,4,7,j<round(u*14)?jump.color:phosphor)
      return
    }
    const dock=t>=24.85
    for(let i=1;i<=3;i++) ring(240,270,(dock?6:12)*i,6*i,phosphor)
    line(205,270,275,270,phosphor)
    line(240,252,240,288,phosphor)
    if(dock) {
      ring(240+12*(1-ease(24,27,t)),270,5,5,green)
    } else {
      line(240,270,240+35*cos(4*t),270+17*sin(4*t),green)
      for(const [x,y] of contacts) box(238+(x-240)*.13,268+(y-123)*.13,4,4,amber)
    }
    center(dock?'ALIGNMENT':'RADAR',244,ice)
    center(dock?(t<27?'ALIGNING':'ON AXIS'):contacts.length+(contacts.length===1?' CONTACT':' CONTACTS'),290,green)
  }

  function frame(seconds) {
    const t=seconds%duration
    const jump=jumps.find(j=>t>=j.start && t<j.end)
    const contacts=[]
    const last=impacts.findLast(event=>event.time<=t)
    const age=last?t-last.time:Infinity
    const shield=Math.max(0,impacts.reduce((n,event)=>t>=event.time?n-event.damage:n,fixture.shield))
    const shake=age<.32?5*(1-age/.32):0
    const roll=.06*sin(1.5*t)*ease(22,19,t)+pathX(t)*.34
    const speed=jump?300:round((145+145*ease(0,4,t)-42*ease(10,13,t))*(1-ease(19,28.55,t)))
    const mode=jump?'WARP':t<3.5?'CRUISE':t<beltJump.start?'INTERCEPT':
      t<portJump.start?'BELT RUN':t<24.85?'APPROACH':t<28.55?'AUTO DOCK':'DOCKED'
    c.save()
    if (shake) c.translate(round(shake*sin(age*92)),round(shake*cos(age*74)))
    c.translate(240,123)
    c.rotate(roll)
    c.translate(-240,-123)
    sky(t)
    if (t>=portJump.exit) approach(t,contacts)
    if (t>=beltJump.exit && t<portJump.exit) debris(t,contacts)
    if (t<11.7) {
      dogfight(t,contacts)
      returnFire(t)
    }
    if (age<.56) shieldBurst(last,age)
    c.restore()

    if (jump) warp(jump,t)
    panel(t,contacts,speed,mode,shield,age<.35?last:null,jump)
    const score=encounters.reduce((n,e)=>n+(!e.flyby && t>=e.end?fixture.encounters[e.kind].points:0),fixture.score)
    for(const [x,caption,value,col] of [[67,'SCORE',String(score).padStart(6,'0'),green],
      jump?[342,'WARP TO',jump.name,jump.color]:[342,t<24.85?'SPEED':'BERTH',t<24.85?speed+' M/S':round(52*(1-ease(24.85,28.55,t)))+' M',amber]]) {
      box(x-4,18,78,33,'#010b19c0')
      label(caption,x,22,ice)
      label(value,x,33,col,2)
    }
    box(205,19,70,13,'#010b19cf')
    center('DEMO  00:'+String(30-Math.floor(t)).padStart(2,'0'),22,ice)
    if (t<3.45) {
      c.save()
      c.globalAlpha=1-ease(2.65,3.45,t)
      c.translate(240,105+12*(1-ease(0,1,t)))
      c.transform(1,0,-.24,1,0,0)
      label('STARFREIGHT',0,4,'#051027',4,'center')
      label('STARFREIGHT',0,2,blue,4,'center')
      label('STARFREIGHT',0,0,ice,4,'center')
      c.restore()
    }
    if(t>=beltJump.end && t<portJump.start) aim(240-60*pathX(t),123-48*pathY(t),green)
    const status=t<3?'VEGA RUN':t<4.7?'CONTACTS AHEAD':t<6?'TRACKING':
      t<7.45?'PULSE LOCK':t<8.4?'HIT +'+fixture.encounters[0].points:
      t<10.85?'ION LOCK':t<11.85?'HIT +'+fixture.encounters[1].points:
      t<portJump.start?'PROXIMITY ALERT':t<24.85?'VEGA APPROACH':t<28.55?'CLEARED TO DOCK':'DOCKING COMPLETE'
    box(180,189,120,17,'#010b19d9')
    if(age<.87) center(last.source+'  SHIELD -'+last.damage,194,white)
    else if(jump) center(t<jump.exit?'WARP ENGAGED':'ARRIVING  '+jump.name,194,ice)
    else center(status,194,t<3||mode==='BELT RUN'?amber:green)
    const fade=1-ease(0,.42,t)*ease(30,29.55,t)
    if (fade>0) {
      c.globalAlpha=fade
      box(0,0,480,360,'#01040b')
      c.globalAlpha=1
    }
  }
  return frame
}

loadCockpit(fixture).then(game=>{
  const draw=flightDemo(game)
  const start=performance.now()
  function animate(now) {
    draw(Math.max(0,now-start)/1000)
    requestAnimationFrame(animate)
  }
  requestAnimationFrame(animate)
})
