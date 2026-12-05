import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
// Reuses the import-safe shared renderer and vendored Barlow Condensed fonts from the repository root.
const ROOT=path.dirname(fileURLToPath(import.meta.url));
const RT=new URL('../../',import.meta.url);
const {loadSatori,renderSatori,renderPlaywright}=await import(new URL('tools/render.mjs',RT).href);
const {chromium}=await import(new URL('node_modules/playwright/index.mjs',RT).href);
const fixture=JSON.parse(await fs.readFile(path.join(ROOT,'fixture.json'),'utf8'));
const {width:W,height:H,opening,delivery,record,recovery,theme:{palette:P,radius:R,borderWidth:BW,type:TY}}=fixture;
const fonts={
 regular:await fs.readFile(new URL('tools/fonts/barlow-condensed/BarlowCondensed-Regular.ttf',RT)),
 bold:await fs.readFile(new URL('tools/fonts/barlow-condensed/BarlowCondensed-Bold.ttf',RT))
};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const svgData=s=>`data:image/svg+xml;base64,${Buffer.from(s).toString('base64')}`;
const node=(type,id,style,children,extra={})=>({type,props:{...(id?{id}:{}),style,children,...extra}});
const box=(id,style,children)=>node('div',id,{display:'flex',...style},children);
const img=(id,src,x,y,w,h=w,extra={})=>node('img',id,{position:'absolute',left:x,top:y,width:w,height:h,objectFit:'contain',...extra},undefined,{src});

// AS-12: compute every font size from S = min(width, height) and cap height from the bold TTF OS/2 table.
const S=Math.min(W,H);
const PX=Object.fromEntries(Object.entries(TY.pct).map(([k,v])=>[k,Math.round(S*v)]));
const capRatio=ttf=>{const n=ttf.readUInt16BE(4);const tab={};for(let i=0;i<n;i++){const o=12+i*16;tab[ttf.toString('latin1',o,o+4)]=ttf.readUInt32BE(o+8)}return ttf.readInt16BE(tab['OS/2']+88)/ttf.readUInt16BE(tab.head+18)};
const CAP=capRatio(fonts.bold)*PX.headline;

// Hand-authored industrial vector icons (96x96 viewBox, stroke-only), one per stage and recovery tool.
const ico=(color,inner,sw=4.5)=>svgData(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`);
const icons={
 // 01 Selected Issue: framed GitHub issue ticket with issue-dot and selection checkmark.
 issue:'<rect x="14" y="14" width="54" height="68" rx="6"/><circle cx="32" cy="34" r="6"/><circle cx="32" cy="34" r="1.5" fill="currentColor"/><path d="M44 34 H58 M26 50 H58 M26 62 H48"/><circle cx="68" cy="66" r="16" fill="#FFFFFF"/><path d="M61 66 L66 71 L76 60"/>',
 // 02 Conveyor: conveyor belt with three rollers carrying a contract checklist block.
 conveyor:'<rect x="12" y="54" width="72" height="24" rx="12"/><circle cx="28" cy="66" r="5"/><circle cx="48" cy="66" r="5"/><circle cx="68" cy="66" r="5"/><rect x="26" y="18" width="44" height="30" rx="4"/><path d="M35 28 H56 M35 38 H50"/>',
 // 03 Kickstart: single durable outer-loop anchor orbiting one fixed owner post.
 kickstart:'<circle cx="48" cy="48" r="10"/><path d="M48 58 V76 M36 76 H60"/><path d="M22 48 A26 26 0 1 1 70 62"/><path d="M16 40 L22 48 L30 42"/>',
 // Pickup: a work ticket checked at the admission point.
 pickup:'<rect x="19" y="14" width="51" height="65" rx="5"/><path d="M30 27 H58 M30 37 H58 M30 47 H46"/><circle cx="66" cy="62" r="16" fill="#FFFFFF"/><path d="M58 62 L64 68 L74 55"/>',
 // 05 Jog: pickup revalidation check leading into a strict serial 1-by-1 execution track.
 jog:'<rect x="12" y="24" width="24" height="40" rx="5"/><path d="M18 44 L23 49 L31 38"/><rect x="44" y="24" width="18" height="40" rx="5"/><rect x="68" y="24" width="16" height="40" rx="5"/><path d="M36 44 H44 M62 44 H68 M12 76 H84 M78 70 L84 76 L78 82"/>',
 // 06 Independent QA: commit head inspected under a verification lens with checkmark.
 qa:'<circle cx="26" cy="24" r="8"/><path d="M26 32 V78"/><circle cx="56" cy="46" r="20"/><path d="M70 60 L84 74"/><path d="M47 46 L53 52 L65 39"/>',
 // 07 PR Handoff: branch merge fork reaching a terminal boundary flag.
 handoff:'<circle cx="24" cy="24" r="7"/><circle cx="24" cy="72" r="7"/><circle cx="62" cy="28" r="7"/><path d="M24 31 V65 M24 56 C24 42 62 48 62 35"/><path d="M76 16 V80 M76 20 L88 26 L76 32"/>',
 // 08 Merge & Reconcile: approval lock/seal above reconciled ledger bars.
 merge:'<path d="M34 38 V28 A14 14 0 0 1 62 28 V38"/><rect x="24" y="38" width="48" height="32" rx="6"/><path d="M40 54 L46 60 L58 47"/><path d="M20 80 H76"/>',
 // 09 Radar & Closeout: concentric radar rings, sweep arm, and cycle feedback blip.
 radar:'<circle cx="48" cy="48" r="32"/><circle cx="48" cy="48" r="18"/><circle cx="48" cy="48" r="4"/><path d="M48 48 L72 28"/><circle cx="64" cy="56" r="3.5"/><circle cx="34" cy="36" r="3.5"/>',
 // Recovery 1 - Workhorse: diagnostic wrench with stepped evidence ticks.
 workhorse:'<path d="M58 22 A14 14 0 0 0 40 40 L20 60 A7 7 0 0 0 30 70 L50 50 A14 14 0 0 0 68 32 L60 40 L52 32 Z"/><path d="M64 62 L70 68 L82 54 M64 78 H82"/>',
 // Recovery 2 - Anti-Stall: routing switch splitting one blocked inlet into three clean tracks.
 antistall:'<path d="M14 48 H38"/><circle cx="38" cy="48" r="5"/><path d="M43 44 L64 24 H82 M76 18 L82 24 L76 30"/><path d="M43 48 H82 M76 42 L82 48 L76 54"/><path d="M43 52 L64 72 H82 M76 66 L82 72 L76 78"/>',
 // Recovery 3 - Unstuck: fulcrum lever lifting a jammed block with a single forward push.
 unstuck:'<path d="M16 74 L74 44"/><polygon points="44,60 36,76 52,76"/><rect x="56" y="20" width="22" height="22" rx="4"/><path d="M22 32 H46 M40 26 L46 32 L40 38"/>'
};
const required=[
 [opening.stations,['issue','conveyor','kickstart']],
 [delivery.stations,['pickup','jog','qa','handoff','merge']],
 [recovery.stations,['workhorse','antistall','unstuck']],
 [record.issues,['a','b','c']]
];
for(const [group,ids] of required){
 assert.deepEqual(group.map(item=>item.id),ids,`fixture must contain ${ids.join(', ')} in order`);
}
assert.equal(record.id,'radar','fixture must contain the Radar shift record');
const stages=[...opening.stations,...delivery.stations,record,...recovery.stations];
for(const {id} of stages)assert.ok(icons[id],`no icon drawn for stage ${id}`);

const M=90, INNER=W-2*M;
const CARD_Y=634, CARD_W=380, CARD_H=282, GAP=80;
const recordY=1040, recordH=304;
const stationX=index=>M+index*(CARD_W+GAP);
const columnX=index=>M+index*740;
const texts=[], containers={}, iconParents={}, graphics=[], usedSizes=new Set();

function label(id,copy,style={},parent){
 assert.ok(typeof copy==='string'&&copy.trim(),`text ${id} must be non-empty`);
 assert.ok(!texts.includes(id),`duplicate text id ${id}`);
 texts.push(id);
 if(parent)containers[id]=parent;
 const fontSize=style.fontSize??PX.body;
 usedSizes.add(fontSize);
 return node('span',id,{fontSize,lineHeight:1.18,color:P.ink,...style},copy.replaceAll('\n',' '));
}

function icon(id,parent,x,y,size,labelPx,color=P.ink){
 const assetId='asset_'+id;
 iconParents[assetId]=parent;
 graphics.push({height:size,labelPx});
 return img(assetId,ico(color,icons[id]),x,y,size);
}

function position(left,top,width,height){
 return {position:'absolute',left,top,width,...(height===undefined?{}:{height})};
}

function group(item,x,y,width,height,{compact=false,card=false,accent=false}={}){
 const {id,title,desc}=item;
 const size=compact?50:58;
 const fontSize=compact?PX.section:PX.subhead;
 const heading={fontSize,fontWeight:700,lineHeight:1.2};
 const body={color:P.muted,lineHeight:1.16};
 const border=card?{border:`${BW}px solid ${accent?P.accent:P.rail}`,borderRadius:R,backgroundColor:P.surface}:{};
 return box(id,{...position(x,y,width,height),...border},[
  icon(id,id,card?22:0,card?10:0,size,fontSize,accent?P.accent:P.ink),
  ...(item.marker?[box(null,{...position(94,12,width-118),justifyContent:'flex-end'},[
   label(id+'_marker',item.marker,{fontSize:PX.section,fontWeight:700,color:accent||id==='pickup'?P.accent:P.rail},id)
  ])]:[]),
  box(null,{
   ...position(card?22:size+18,card?64:5,card?width-44:width-size-26),
   flexDirection:'column',gap:8
  },[
   label(id+'_title',title,heading,id),
   label(id+'_desc',desc,body,id)
  ])
 ]);
}

const rail=[];
function line(d,color=P.rail,width=4,dash=''){
 rail.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash?` stroke-dasharray="${dash}"`:''}/>`);
}
function arrow(x,y,dir,color=P.rail){
 const points=dir==='right'?[[x,y],[x-17,y-10],[x-17,y+10]]:[[x,y],[x+17,y-10],[x+17,y+10]];
 rail.push(`<polygon points="${points.map(point=>point.join(',')).join(' ')}" fill="${color}"/>`);
}

for(let i=0;i<delivery.stations.length-1;i++){
 const x1=stationX(i)+CARD_W+4, x2=stationX(i+1)-6;
 const y=CARD_Y+139;
 const color=i===3?P.accent:P.rail;
 for(const dy of [-7,7])line(`M ${x1} ${y+dy} H ${x2-16}`,color,3);
 for(let x=x1+10;x<x2-20;x+=15)line(`M ${x} ${y-7} V ${y+7}`,P.rule,2);
 arrow(x2,y,'right',color);
}

// Stale work diverts below the belt and must return to its pickup check.
line(`M 332 ${CARD_Y+CARD_H+3} V 1019 H 49 V 773 H ${M-22}`,P.accent,4,'13 10');
arrow(M-5,773,'right',P.accent);
// The closeout record feeds the next start of day through a distinct perimeter return.
line(`M ${W-M+4} 1091 H 2353 V 365 H 2020`,P.rail,3.5,'13 10');
arrow(2004,365,'left');
for(const y of [329,560,1361,1530])line(`M ${M} ${y} H ${W-M}`,P.rule,2);
const trackLayer=svgData(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${rail.join('')}</svg>`);

const children=[img('tracks',trackLayer,0,0,W,H)];
children.push(
 box('header',{...position(M,20,INNER),flexDirection:'column',gap:4},[
  label('eyebrow',fixture.eyebrow,{fontSize:PX.section,fontWeight:700,letterSpacing:2,color:P.accent}),
  label('title',fixture.title,{fontSize:PX.headline,fontWeight:700,lineHeight:1.2,letterSpacing:-1}),
  label('subtitle',fixture.subtitle,{fontSize:PX.subhead,color:P.muted})
 ]),
 box('opening_title_box',position(M,331,760),[
  label('opening_title',opening.label,{fontSize:PX.subhead,fontWeight:700})
 ]),
 box('resume_box',{...position(1380,340,604),justifyContent:'flex-end'},[
  label('resume',opening.resume,{fontSize:PX.section,fontWeight:700,color:P.rail})
 ]),
 ...opening.stations.map((item,i)=>group(item,columnX(i),398,710,159,{compact:true})),
 box('delivery_title_box',position(M,564,760),[
  label('delivery_title',delivery.label,{fontSize:PX.subhead,fontWeight:700})
 ]),
 ...delivery.stations.map((item,i)=>group(item,stationX(i),CARD_Y,CARD_W,CARD_H,{card:true,accent:item.id==='merge'})),
 box('hold_box',{...position(363,927,840,102),flexDirection:'column',gap:1},[
  label('hold',delivery.hold,{fontSize:PX.section,fontWeight:700,color:P.accent},'hold_box'),
  label('refresh',delivery.refresh,{color:P.muted},'hold_box')
 ]),
 box('limits_box',{...position(1420,927,890,102),flexDirection:'column',gap:1},[
  label('stop',delivery.stop,{fontSize:PX.section,fontWeight:700,color:P.ink},'limits_box'),
  label('limits',delivery.limits,{color:P.muted},'limits_box')
 ])
);

children.push(box('shift_record',{
 ...position(M,recordY,INNER,recordH),
 borderRadius:R,backgroundColor:P.ink
},[
 icon(record.id,'shift_record',37,23,58,PX.subhead,P.surface),
 box('record_header',{...position(110,22,2026),alignItems:'center',gap:32},[
  label('record_title',record.title,{fontSize:PX.subhead,fontWeight:700,color:P.surface},'shift_record'),
  label('record_desc',record.desc,{color:P.surface},'shift_record')
 ]),
 ...record.issues.map((issue,i)=>box('record_'+issue.id,{
  ...position(38+i*722,112,674,190),borderTop:`2px solid ${P.rule}`,paddingTop:16,
  flexDirection:'column',gap:6
 },[
  label('record_'+issue.id+'_title',issue.title,{fontSize:PX.subhead,fontWeight:700,color:P.surface},'record_'+issue.id),
  label('record_'+issue.id+'_desc',issue.desc,{color:P.surface},'record_'+issue.id)
 ]))
]));
children.push(
 box('recovery_title_box',position(M,1370,INNER),[
  label('recovery_title',recovery.label,{fontSize:PX.section,fontWeight:700,color:P.muted})
 ]),
 ...recovery.stations.map((item,i)=>group(item,columnX(i),1419,710,110,{compact:true})),
 box('footer',{...position(M,1546,INNER,85),justifyContent:'space-between'},[
  label('scale_note',fixture.disclaimer,{color:P.muted},'footer'),
  label('footer_credit',fixture.credit,{fontWeight:700,letterSpacing:1.4,color:P.muted},'footer')
 ])
);

const scene=box('canvas',{position:'relative',width:W,height:H,backgroundColor:P.ground,fontFamily:'Barlow Condensed',fontFeatureSettings:'"calt" 0,"liga" 0',fontVariantLigatures:'none',overflow:'hidden'},children);

await loadSatori();
const result=await renderSatori(scene,fonts,W,H,'Barlow Condensed');
const browser=await chromium.launch({headless:true});
let chromiumResult;
try{
 const context=await browser.newContext({viewport:{width:W,height:H},deviceScaleFactor:1});
 context.setDefaultTimeout(30000);
 chromiumResult=await renderPlaywright(context,scene,fonts,W,H,'Barlow Condensed');
 await context.close();
}finally{await browser.close()}

// Non-vacuous AS-12 and layout checks across both backends.
const findings=[];
// Chromium measures the rendered text range; Satori reports the allocated span width.
const titleBox=chromiumResult.textBoxes.title;
const maxGraphic=Math.max(recordH,CARD_H,...graphics.map(g=>g.height));
const minIconLabelRatio=Math.min(...graphics.map(g=>g.labelPx/g.height));
const as12={
 S,px:PX,distinctSizes:[...usedSizes].sort((a,b)=>b-a),
 headlinePctOfS:+(PX.headline/S).toFixed(4),
 bodyPctOfS:+(PX.body/S).toFixed(4),
 headlineToBody:+(PX.headline/PX.body).toFixed(2),
 headlinePctOfWidth:titleBox?+(titleBox.width/W).toFixed(3):null,
 capHeightPx:+CAP.toFixed(1),
 maxGraphicHeightPx:maxGraphic,
 maxGraphicToCap:+(maxGraphic/CAP).toFixed(2),
 minIconLabelRatio:+minIconLabelRatio.toFixed(3)
};
if(usedSizes.size>4)findings.push({reason:'AS-12: more than 4 font sizes',sizes:as12.distinctSizes});
if(as12.headlinePctOfS<0.07||as12.headlinePctOfS>0.10)findings.push({reason:'AS-12: headline outside 7-10% of S',pct:as12.headlinePctOfS});
if(as12.bodyPctOfS<0.018)findings.push({reason:'AS-12: body below 1.8% of S floor',pct:as12.bodyPctOfS});
if(as12.headlineToBody<4)findings.push({reason:'AS-12: headline:body below 4:1',ratio:as12.headlineToBody});
if(!(as12.headlinePctOfWidth>=0.5&&as12.headlinePctOfWidth<=0.85))findings.push({reason:'AS-12: headline width outside 50-85% of canvas',pct:as12.headlinePctOfWidth});
if(as12.maxGraphicToCap>3)findings.push({reason:'AS-12: graphic taller than 3x headline cap height',ratio:as12.maxGraphicToCap});
if(as12.minIconLabelRatio<0.7)findings.push({reason:'AS-12: icon-plus-label ratio below 70%',ratio:as12.minIconLabelRatio});
if(result.missingSegments.length)findings.push({backend:'satori',reason:'unsupported glyphs',segments:result.missingSegments});
if(!chromiumResult.fontLoaded)findings.push({backend:'chromium',reason:'Barlow Condensed did not load'});

const finite=b=>b&&[b.x,b.y,b.width,b.height].every(Number.isFinite)&&b.width>0&&b.height>0;
const inside=(b,o,t=1)=>b.x>=o.x-t&&b.y>=o.y-t&&b.x+b.width<=o.x+o.width+t&&b.y+b.height<=o.y+o.height+t;
const canvas={x:0,y:0,width:W,height:H};
const backends={satori:{text:result.textBoxes,bounds:result.bounds},chromium:{text:chromiumResult.textBoxes,bounds:chromiumResult.bounds}};
const expectedText=[
 'eyebrow','title','subtitle','opening_title','resume','delivery_title','hold','refresh','stop','limits',
 'record_title','record_desc','recovery_title','scale_note','footer_credit',
 ...stages.filter(item=>item.id!==record.id).flatMap(({id})=>[id+'_title',id+'_desc']),
 ...record.issues.flatMap(({id})=>['record_'+id+'_title','record_'+id+'_desc']),
 'pickup_marker','jog_marker','handoff_marker','merge_marker'
];
assert.deepEqual([...texts].sort(),expectedText.sort(),'scene must contain exactly the required text ids');

for(const [name,b] of Object.entries(backends)){
 for(const id of texts){
  const t=b.text[id];
  if(!finite(t)){findings.push({id,backend:name,reason:'missing or non-finite text geometry'});continue}
  if(!inside(t,canvas,.5))findings.push({id,backend:name,reason:'text outside canvas',box:t});
  const c=containers[id];
  if(c){const cb=b.bounds[c];if(!finite(cb))findings.push({id,backend:name,reason:'missing container geometry',container:c});else if(!inside(t,cb,1.5))findings.push({id,backend:name,reason:'text escapes its container',container:c,box:t,containerBox:cb})}
 }
 for(const [id,parentId] of Object.entries(iconParents)){
  const ib=b.bounds[id],cb=b.bounds[parentId];
  if(!finite(ib)||!finite(cb))findings.push({id,backend:name,reason:'missing or non-finite icon or container geometry'});
  else if(!inside(ib,canvas,.5)||!inside(ib,cb,1))findings.push({id,backend:name,reason:'icon outside canvas or card',box:ib});
 }
 for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){
  const a=b.text[texts[i]],c=b.text[texts[j]];
  if(finite(a)&&finite(c)&&Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x)>1&&Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y)>1)findings.push({backend:name,reason:'overlapping text',ids:[texts[i],texts[j]]});
 }
}
for(const id of texts){
 const p=chromiumResult.textBoxes[id];
 if(finite(p)&&(p.scrollWidth>p.clientWidth+1||p.scrollHeight>p.clientHeight+1))findings.push({id,backend:'chromium',reason:'text overflow',box:p});
}
const found=(function collect(n){return [...(n.type==='img'&&n.props?.id?.startsWith('asset_')?[n.props.id]:[]),...(Array.isArray(n.props?.children)?n.props.children.flatMap(collect):[])]})(scene);
assert.deepEqual([...found].sort(),stages.map(s=>'asset_'+s.id).sort(),'one separate image node per required stage icon, no more, no fewer');
assert.equal(found.length,12);
assert.equal(result.png.readUInt32BE(16),W);assert.equal(result.png.readUInt32BE(20),H);
assert.equal(chromiumResult.png.readUInt32BE(16),W);assert.equal(chromiumResult.png.readUInt32BE(20),H);

const OUT=path.join(ROOT,'renders');
await fs.mkdir(OUT,{recursive:true});
const outPng=path.join(OUT,'software-factory.png');
const responsive=chromiumResult.html.replace('</head>',`<style>html,body{width:100%!important;height:100%!important;overflow:auto!important;background:${P.ground}}#canvas{transform-origin:top left}span[contenteditable]{outline:1px dashed ${P.accent};cursor:text}</style></head>`).replace('</body>',`<script>function fit(){const s=Math.min(1,innerWidth/${W});document.getElementById('canvas').style.transform='scale('+s+')';document.body.style.minHeight=(${H}*s)+'px'}addEventListener('resize',fit);fit();document.querySelectorAll('span').forEach(e=>{e.title='Double-click to edit this label';e.addEventListener('dblclick',()=>{e.contentEditable='true';e.focus()});e.addEventListener('blur',()=>e.removeAttribute('contenteditable'))});</script></body>`);
const evidence={renderer:'Shared root tools/render.mjs renderSatori / renderPlaywright functions; vendored Barlow Condensed fonts',generatedAt:new Date().toISOString(),width:W,height:H,as12,stages:stages.map(s=>s.id),imageNodes:found,textIds:texts,artifactDigests:{png:sha(result.png),svg:sha(result.svg),html:sha(responsive),chromiumPng:sha(chromiumResult.png)},satoriBounds:result.bounds,chromiumText:chromiumResult.textBoxes,findings};
await fs.writeFile(path.join(ROOT,'verification.json'),JSON.stringify(evidence,null,2)+'\n');
assert.equal(findings.length,0,JSON.stringify(findings,null,1));
await fs.writeFile(outPng,result.png);
await fs.writeFile(path.join(OUT,'software-factory-chromium.png'),chromiumResult.png);
await fs.writeFile(path.join(ROOT,'software-factory.svg'),result.svg);
await fs.writeFile(path.join(OUT,'software-factory.html'),responsive);
console.log(`PASS: ${found.length} separate icon nodes; ${texts.length} text ids present and unique; ${W}x${H} in both backends; AS-12 sizes ${as12.distinctSizes.join('/')} px; text and icons inside canvas and cards in Satori and Chromium; no text overflow or overlap.`);

// Accessible PDF (tools/pdf.mjs): headings, alt text, reading order and contrast verified by reading back.
const {renderAccessiblePdf,writeAll,summarize}=await import(new URL('tools/pdf.mjs',RT).href);
const pdfSpec={
 title:fixture.title,lang:'en',
 headings:{
  title:'h1',opening_title:'h2',delivery_title:'h2',record_title:'h2',recovery_title:'h2',
  ...Object.fromEntries(stages.filter(item=>item.id!==record.id).map(({id})=>[id+'_title','h3'])),
  ...Object.fromEntries(record.issues.map(({id})=>['record_'+id+'_title','h3']))
 },
 images:{
  ...Object.fromEntries(stages.map(({id})=>['asset_'+id,''])),
  tracks:'The diagram follows three example issues through one eight-hour shift. Daily Planner surfaces carryover and potential checkout conflicts. The operator selects the work and sets its limits. A and C use one serial execution line, in that order. B is held at pickup for stale preparation. Conveyor refreshes B before a new pickup check. Independent QA verifies the exact commit, and human approval of that exact commit precedes separate landing. Closeout records A as landed, B as held with Conveyor, and C as awaiting a landing decision. The next operator starts from that record.'
 },
 order:[
  'header','tracks','opening_title_box','resume_box',...opening.stations.map(({id})=>id),
  'delivery_title_box',...delivery.stations.map(({id})=>id),'hold_box','limits_box',
  'shift_record','recovery_title_box',...recovery.stations.map(({id})=>id),'footer','*'
 ]
};
const pdfBrowser=await chromium.launch({headless:true});
try{
 const pdfResult=await renderAccessiblePdf(pdfBrowser,scene,fonts,W,H,'Barlow Condensed',pdfSpec);
 await writeAll(path.join(ROOT,'software-factory.pdf'),pdfResult);
 console.log(`PDF ${pdfResult.verdict.pass?'PASS':'FAIL'}: software-factory.pdf\n${summarize(pdfResult)}`);
 assert.ok(pdfResult.verdict.pass,'accessible PDF checks failed');
}finally{await pdfBrowser.close()}

const {publishForReview}=await import(new URL('tools/review.mjs',RT).href);
await publishForReview('software-factory',[path.join(OUT,'software-factory.png'),path.join(OUT,'software-factory-chromium.png'),path.join(OUT,'software-factory.html'),path.join(ROOT,'software-factory.pdf')]);
