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
const {width:W,height:H,lanes,stages,theme:{palette:P,radius:R,borderWidth:BW,type:TY}}=fixture;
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

// Required stages by lane so a trimmed or altered fixture fails by name.
const REQUIRED={
 upper:['issue','conveyor','kickstart','flywheel','jog'],
 lower:['qa','handoff','merge','radar'],
 recovery:['workhorse','antistall','unstuck']
};
for(const [lane,ids] of Object.entries(REQUIRED))assert.deepEqual(stages.filter(s=>s.lane===lane).map(s=>s.id),ids,`fixture lane ${lane} must hold exactly the required stages`);
assert.equal(new Set(stages.map(s=>s.id)).size,stages.length,'stage ids must be unique');

// Hand-authored industrial vector icons (96x96 viewBox, stroke-only), one per stage and recovery tool.
const ico=(color,inner,sw=4.5)=>svgData(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`);
const icons={
 // 01 Selected Issue: framed GitHub issue ticket with issue-dot and selection checkmark.
 issue:'<rect x="14" y="14" width="54" height="68" rx="6"/><circle cx="32" cy="34" r="6"/><circle cx="32" cy="34" r="1.5" fill="currentColor"/><path d="M44 34 H58 M26 50 H58 M26 62 H48"/><circle cx="68" cy="66" r="16" fill="#FFFFFF"/><path d="M61 66 L66 71 L76 60"/>',
 // 02 Conveyor: conveyor belt with three rollers carrying a contract checklist block.
 conveyor:'<rect x="12" y="54" width="72" height="24" rx="12"/><circle cx="28" cy="66" r="5"/><circle cx="48" cy="66" r="5"/><circle cx="68" cy="66" r="5"/><rect x="26" y="18" width="44" height="30" rx="4"/><path d="M35 28 H56 M35 38 H50"/>',
 // 03 Kickstart: single durable outer-loop anchor orbiting one fixed owner post.
 kickstart:'<circle cx="48" cy="48" r="10"/><path d="M48 58 V76 M36 76 H60"/><path d="M22 48 A26 26 0 1 1 70 62"/><path d="M16 40 L22 48 L30 42"/>',
 // 04 Flywheel: spoked mechanical wheel with directional continuation arrows.
 flywheel:'<circle cx="48" cy="48" r="24"/><circle cx="48" cy="48" r="7"/><path d="M48 24 V41 M48 55 V72 M24 48 H41 M55 48 H72"/><path d="M22 22 A36 36 0 0 1 74 22"/><path d="M68 15 L76 22 L66 26"/>',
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
for(const s of stages)assert.ok(icons[s.id],`no icon drawn for stage ${s.id}`);

// Geometry has one owner.
const M=90,USABLE_W=W-2*M;
const MAIN_ICON=64,REC_ICON=50;
const CARD_H=258;
const ROW1_Y=456,ROW1_W=384,ROW1_GAP=75;
const row1X=c=>M+c*(ROW1_W+ROW1_GAP);
const ROW2_Y=860,ROW2_W=440,ROW2_GAP=90,GATE_W=280;
const ROW2_X=[M,M+ROW2_W+ROW2_GAP,M+2*ROW2_W+ROW2_GAP+GATE_W,M+3*ROW2_W+2*ROW2_GAP+GATE_W];
const GATE_CX=ROW2_X[1]+ROW2_W+GATE_W/2; // x = 1200 (exact horizontal center)
const REC_RULE_Y=1214,REC_HDR_Y=1234,REC_Y=1296,REC_W=700,REC_GAP=60,REC_H=180;
const recX=c=>M+c*(REC_W+REC_GAP);
const FOOTER_RULE_Y=H-160,FOOTER_Y=H-132;

const texts=[],container={},seenText=new Set(),usedSizes=new Set();
const textNode=(id,s,style,within)=>{
 assert.ok(typeof s==='string'&&s.trim(),`text ${id} must be non-empty`);
 assert.ok(!seenText.has(id),`duplicate text id ${id}`);
 seenText.add(id);texts.push(id);if(within)container[id]=within;
 const fsPx=style.fontSize??PX.body;
 usedSizes.add(fsPx);
 return node('span',id,{fontSize:fsPx,lineHeight:1.2,color:P.ink,...style},s);
};

const iconIds=[],graphics=[];
const cardFor=s=>{
 const isUpper=s.lane==='upper';
 const x=isUpper?row1X(s.col):ROW2_X[s.col];
 const y=isUpper?ROW1_Y:ROW2_Y;
 const w=isUpper?ROW1_W:ROW2_W;
 const isApproval=s.id==='merge';
 const stroke=isApproval?P.accent:P.rail;
 const iconColor=isApproval?P.accent:P.ink;
 const cid='card_'+s.id;
 iconIds.push('asset_'+s.id);
 graphics.push({id:'asset_'+s.id,height:MAIN_ICON,labelPx:PX.subhead});
 return box(cid,{position:'absolute',left:x,top:y,width:w,height:CARD_H,border:`${BW}px solid ${stroke}`,borderRadius:R,backgroundColor:P.surface},[
  img('asset_'+s.id,ico(iconColor,icons[s.id],4.5),22,10,MAIN_ICON),
  box('stepbox_'+s.id,{position:'absolute',left:w-24-80,top:24,width:80,justifyContent:'flex-end'},[
   textNode(s.id+'_step',s.step,{fontSize:PX.section,fontWeight:700,letterSpacing:1.5,color:isApproval?P.accent:P.muted},cid)
  ]),
  box('body_'+s.id,{position:'absolute',left:22,top:78,width:w-44,flexDirection:'column',gap:6},[
   textNode(s.id+'_title',s.title,{fontSize:PX.subhead,fontWeight:700,lineHeight:1.2,color:P.ink},cid),
   textNode(s.id+'_desc',s.desc,{fontSize:PX.body,fontWeight:400,lineHeight:1.24,color:P.muted},cid)
  ])
 ]);
};

// Unboxed recovery workbench items (AS-3 & AS-14: hairline-divided, no nested cards).
const bayFor=s=>{
 const x=recX(s.col),y=REC_Y,bid='bay_'+s.id;
 iconIds.push('asset_'+s.id);
 graphics.push({id:'asset_'+s.id,height:REC_ICON,labelPx:PX.section});
 return box(bid,{position:'absolute',left:x,top:y,width:REC_W,height:REC_H},[
  img('asset_'+s.id,ico(P.rail,icons[s.id],5.2),0,10,REC_ICON),
  box('body_'+s.id,{position:'absolute',left:REC_ICON+18,top:8,width:REC_W-REC_ICON-24,flexDirection:'column',gap:8},[
   textNode(s.id+'_title',s.title.toUpperCase(),{fontSize:PX.section,fontWeight:700,letterSpacing:1,color:P.ink},bid),
   textNode(s.id+'_desc',s.desc,{fontSize:PX.body,fontWeight:400,lineHeight:1.25,color:P.muted},bid)
  ])
 ]);
};

// Mechanical conveyor tracks, handoff arrows, approval gate, and dashed feedback rails.
const svgParts=[];
const arrowHead=(x,y,dir,color,len=14,half=9)=>{
 const pts={
  r:[[x,y],[x-len,y-half],[x-len,y+half]],
  l:[[x,y],[x+len,y-half],[x+len,y+half]],
  d:[[x,y],[x-half,y-len],[x+half,y-len]],
  u:[[x,y],[x-half,y+len],[x+half,y+len]]
 }[dir];
 return `<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${color}"/>`;
};
const pathLine=(d,color,w=3,dash='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash?` stroke-dasharray="${dash}"`:''}/>`;
// Horizontal conveyor track segment between two cards (double rail + rollers + directional chevron).
const conveyorSegment=(x1,x2,y,color)=>{
 const railTop=y-7,railBot=y+7;
 let out=pathLine(`M ${x1} ${railTop} L ${x2-16} ${railTop}`,color,2.5);
 out+=pathLine(`M ${x1} ${railBot} L ${x2-16} ${railBot}`,color,2.5);
 for(let rx=x1+14;rx<x2-22;rx+=18)out+=`<line x1="${rx}" y1="${railTop}" x2="${rx}" y2="${railBot}" stroke="${P.rule}" stroke-width="2"/>`;
 out+=arrowHead(x2,y,'r',color,16,10);
 return out;
};

// Row 1 conveyor handoffs: 01->02->03->04->05
const r1MidY=ROW1_Y+CARD_H/2;
for(let c=0;c<4;c++){
 const x1=row1X(c)+ROW1_W+4,x2=row1X(c+1)-6;
 svgParts.push(conveyorSegment(x1,x2,r1MidY,P.rail));
}
// Prep-only subtle boundary tick between 02 Conveyor and 03 Kickstart (contained cleanly within Row 1 height)
const prepGateX=row1X(1)+ROW1_W+ROW1_GAP/2;
svgParts.push(pathLine(`M ${prepGateX} ${ROW1_Y+8} L ${prepGateX} ${r1MidY-18}`,P.rule,2,'6 6'));
svgParts.push(pathLine(`M ${prepGateX} ${r1MidY+18} L ${prepGateX} ${ROW1_Y+CARD_H-8}`,P.rule,2,'6 6'));

// Row 1 -> Row 2 conveyor transition: bottom of 05 Jog -> middle corridor -> top of 06 Independent QA
const jogCx=row1X(4)+ROW1_W/2,qaCx=ROW2_X[0]+ROW2_W/2,turnY=776;
svgParts.push(pathLine(`M ${jogCx} ${ROW1_Y+CARD_H+4} L ${jogCx} ${turnY} L ${qaCx} ${turnY} L ${qaCx} ${ROW2_Y-18}`,P.rail,5));
svgParts.push(arrowHead(qaCx,ROW2_Y-4,'d',P.rail,18,11));

// Row 2 conveyor handoffs: 06->07, 07-[APPROVAL GATE]->08, 08->09
const r2MidY=ROW2_Y+CARD_H/2;
svgParts.push(conveyorSegment(ROW2_X[0]+ROW2_W+4,ROW2_X[1]-6,r2MidY,P.rail));
// Gated crossing from 07 PR Handoff to 08 Merge & Reconcile (unobstructed conveyor crossing below gate text at x = 1200)
const gateTrackY=ROW2_Y+196;
svgParts.push(pathLine(`M ${GATE_CX} ${ROW2_Y+160} L ${GATE_CX} ${gateTrackY-20}`,P.accent,3,'6 6'));
svgParts.push(pathLine(`M ${GATE_CX} ${gateTrackY+20} L ${GATE_CX} ${ROW2_Y+CARD_H-2}`,P.accent,3,'6 6'));
svgParts.push(pathLine(`M ${ROW2_X[1]+ROW2_W+4} ${gateTrackY-6} L ${GATE_CX-10} ${gateTrackY-6}`,P.rail,2.5));
svgParts.push(pathLine(`M ${ROW2_X[1]+ROW2_W+4} ${gateTrackY+6} L ${GATE_CX-10} ${gateTrackY+6}`,P.rail,2.5));
for(let rx=ROW2_X[1]+ROW2_W+18;rx<GATE_CX-18;rx+=18)svgParts.push(`<line x1="${rx}" y1="${gateTrackY-6}" x2="${rx}" y2="${gateTrackY+6}" stroke="${P.rule}" stroke-width="2"/>`);
// Vertical approval latch post right at the crossing
svgParts.push(`<line x1="${GATE_CX}" y1="${gateTrackY-16}" x2="${GATE_CX}" y2="${gateTrackY+16}" stroke="${P.accent}" stroke-width="5" stroke-linecap="round"/>`);
svgParts.push(pathLine(`M ${GATE_CX+10} ${gateTrackY-6} L ${ROW2_X[2]-20} ${gateTrackY-6}`,P.accent,2.5));
svgParts.push(pathLine(`M ${GATE_CX+10} ${gateTrackY+6} L ${ROW2_X[2]-20} ${gateTrackY+6}`,P.accent,2.5));
for(let rx=GATE_CX+22;rx<ROW2_X[2]-24;rx+=18)svgParts.push(`<line x1="${rx}" y1="${gateTrackY-6}" x2="${rx}" y2="${gateTrackY+6}" stroke="${P.rule}" stroke-width="2"/>`);
svgParts.push(arrowHead(ROW2_X[2]-4,gateTrackY,'r',P.accent,16,10));
// 08 -> 09 standard conveyor handoff
svgParts.push(conveyorSegment(ROW2_X[2]+ROW2_W+4,ROW2_X[3]-6,r2MidY,P.rail));

// Overhead dashed feedback loop: 05 Jog (revalidates at pickup) -> 02 Conveyor (stale-prep refresh)
const convCx=row1X(1)+ROW1_W/2,refreshY=424;
svgParts.push(pathLine(`M ${jogCx} ${ROW1_Y-4} L ${jogCx} ${refreshY} L ${convCx} ${refreshY} L ${convCx} ${ROW1_Y-16}`,P.accent,4,'13 10'));
svgParts.push(arrowHead(convCx,ROW1_Y-4,'d',P.accent,17,10));

// Bottom-left dashed next-cycle feedback loop: 09 Radar & Closeout -> left margin -> 01 Selected Issue
const radarCx=ROW2_X[3]+ROW2_W/2,cycleY=1150,leftBusX=44;
svgParts.push(pathLine(`M ${radarCx} ${ROW2_Y+CARD_H+4} L ${radarCx} ${cycleY} L ${leftBusX} ${cycleY} L ${leftBusX} ${r1MidY} L ${M-16} ${r1MidY}`,P.rail,3.5,'13 10'));
svgParts.push(arrowHead(M-4,r1MidY,'r',P.rail,14,9));

// Right-gutter dashed recovery bus: leaves Recovery Lane header cue -> rises cleanly up right margin -> re-drives 05 Jog
const rightBusX=W-44,recBusY=REC_HDR_Y+22;
svgParts.push(pathLine(`M ${M+USABLE_W+10} ${recBusY} L ${rightBusX} ${recBusY} L ${rightBusX} ${r1MidY} L ${row1X(4)+ROW1_W+16} ${r1MidY}`,P.muted,3.5,'9 9'));
svgParts.push(arrowHead(row1X(4)+ROW1_W+4,r1MidY,'l',P.muted,14,9));

// Subtle hairline column dividers for the unboxed header guardrails and recovery workbench
svgParts.push(`<line x1="1786" y1="54" x2="1786" y2="302" stroke="${P.rule}" stroke-width="2"/>`);
svgParts.push(`<line x1="${recX(1)-REC_GAP/2}" y1="${REC_Y+6}" x2="${recX(1)-REC_GAP/2}" y2="${REC_Y+REC_H-8}" stroke="${P.rule}" stroke-width="2"/>`);
svgParts.push(`<line x1="${recX(2)-REC_GAP/2}" y1="${REC_Y+6}" x2="${recX(2)-REC_GAP/2}" y2="${REC_Y+REC_H-8}" stroke="${P.rule}" stroke-width="2"/>`);

const trackLayer=svgData(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${svgParts.join('')}</svg>`);

const children=[img('tracks',trackLayer,0,0,W,H)];

// Header: editorial title block (left) + unboxed operating guarantees column (right)
children.push(box('header',{position:'absolute',left:M,top:20,width:1670,flexDirection:'column',gap:4},[
 textNode('eyebrow',fixture.eyebrow,{fontSize:PX.section,fontWeight:700,letterSpacing:2,lineHeight:1.2,color:P.accent}),
 textNode('title',fixture.title,{fontSize:PX.headline,fontWeight:700,lineHeight:1.2,letterSpacing:-1,color:P.ink}),
 textNode('subtitle',fixture.subtitle,{fontSize:PX.subhead,fontWeight:400,lineHeight:1.2,color:P.muted})
]));
children.push(box('guardrails',{position:'absolute',left:1810,top:52,width:500,flexDirection:'column',gap:14},[
 textNode('guard_title',fixture.guardrails.title,{fontSize:PX.section,fontWeight:700,letterSpacing:1.4,lineHeight:1.2,color:P.ink},'guardrails'),
 ...fixture.guardrails.items.map((line,i)=>textNode(`guard_${i}`,line,{fontSize:PX.body,fontWeight:400,lineHeight:1.24,color:P.muted},'guardrails'))
]));
children.push(box('header_rule',{position:'absolute',left:M,top:328,width:USABLE_W,height:2,backgroundColor:P.rule},[]));

// Lane headers and edge annotations
children.push(box('lane_upper_box',{position:'absolute',left:M,top:340,width:1100},[
 textNode('lane_upper',lanes.upper.label,{fontSize:PX.section,fontWeight:700,letterSpacing:1.4,color:lanes.upper.color})
]));
children.push(box('edgebox_refresh',{position:'absolute',left:960,top:374,width:1240,justifyContent:'center'},[
 textNode('edge_refresh',fixture.edges.refresh,{fontSize:PX.body,fontWeight:700,color:P.accent})
]));
children.push(box('edgebox_prep',{position:'absolute',left:row1X(1),top:719,width:760},[
 textNode('edge_prep',fixture.edges.prepNote,{fontSize:PX.body,fontWeight:400,color:P.muted})
]));
children.push(box('lane_lower_box',{position:'absolute',left:350,top:794,width:1400},[
 textNode('lane_lower',lanes.lower.label,{fontSize:PX.section,fontWeight:700,letterSpacing:1.4,color:lanes.lower.color})
]));

// Approval gate label centered cleanly in the upper crossing at x = 1200 between 07 PR Handoff and 08 Merge & Reconcile
children.push(box('gate_box',{position:'absolute',left:GATE_CX-122,top:ROW2_Y+12,width:244,height:156,flexDirection:'column',alignItems:'center',justifyContent:'center',gap:6},[
 textNode('edge_gate_title',fixture.edges.gateTitle,{fontSize:PX.section,fontWeight:700,letterSpacing:1.2,color:P.accent,textAlign:'center'},'gate_box'),
 textNode('edge_gate_note',fixture.edges.gateNote,{fontSize:PX.body,fontWeight:400,lineHeight:1.18,color:P.muted,textAlign:'center'},'gate_box')
]));

// Next-cycle return rail label
children.push(box('edgebox_cycle',{position:'absolute',left:1080,top:1162,width:1010,justifyContent:'flex-end'},[
 textNode('edge_cycle',fixture.edges.nextCycle,{fontSize:PX.body,fontWeight:400,color:P.muted})
]));

// Main stages (01-09) and Recovery workbench items
for(const s of stages){
 children.push(s.lane==='recovery'?bayFor(s):cardFor(s));
}

// Recovery & Support Lane divider and heading
children.push(box('recovery_rule',{position:'absolute',left:M,top:REC_RULE_Y,width:USABLE_W,height:2,backgroundColor:P.rule},[]));
children.push(box('recovery_header',{position:'absolute',left:M,top:REC_HDR_Y,width:USABLE_W,justifyContent:'space-between',alignItems:'center'},[
 textNode('lane_recovery',lanes.recovery.label,{fontSize:PX.section,fontWeight:700,letterSpacing:1.4,color:lanes.recovery.color}),
 textNode('lane_recovery_cue',lanes.recovery.cue,{fontSize:PX.body,fontWeight:700,color:P.muted})
]));

// Footer (rule at H - 160 = 1500, block at H - 132 = 1528)
children.push(box('footer_rule',{position:'absolute',left:M,top:FOOTER_RULE_Y,width:USABLE_W,height:2,backgroundColor:P.rail},[]));
children.push(box('footer',{position:'absolute',left:M,top:FOOTER_Y,width:USABLE_W,flexDirection:'column',gap:10},[
 box('footer_summary',{width:USABLE_W,justifyContent:'space-between',alignItems:'center'},[
  textNode('footer_message',fixture.footerMessage,{fontSize:PX.section,fontWeight:700,letterSpacing:1.2,color:P.ink}),
  textNode('footer_credit','XYZ LAYOUT ENGINE',{fontSize:PX.body,fontWeight:700,letterSpacing:1.6,color:P.muted})
 ]),
 textNode('scale_note',fixture.disclaimer,{fontSize:PX.body,fontWeight:400,color:P.muted})
]));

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
const maxGraphic=Math.max(CARD_H,...graphics.map(g=>g.height));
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
 ...stages.flatMap(s=>s.lane==='recovery'?[s.id+'_title',s.id+'_desc']:[s.id+'_step',s.id+'_title',s.id+'_desc']),
 'eyebrow','title','subtitle','guard_title',...fixture.guardrails.items.map((_,i)=>`guard_${i}`),
 'lane_upper','lane_lower','lane_recovery','lane_recovery_cue',
 'edge_refresh','edge_prep','edge_gate_title','edge_gate_note','edge_cycle',
 'footer_message','footer_credit','scale_note'
];
for(const id of expectedText)if(!texts.includes(id))findings.push({id,reason:'required text id missing from scene'});
assert.ok(texts.length>=expectedText.length&&texts.length>0,'scene must contain the required text ids');

for(const [name,b] of Object.entries(backends)){
 for(const id of texts){
  const t=b.text[id];
  if(!finite(t)){findings.push({id,backend:name,reason:'missing or non-finite text geometry'});continue}
  if(!inside(t,canvas,.5))findings.push({id,backend:name,reason:'text outside canvas',box:t});
  const c=container[id];
  if(c){const cb=b.bounds[c];if(!finite(cb))findings.push({id,backend:name,reason:'missing container geometry',container:c});else if(!inside(t,cb,1.5))findings.push({id,backend:name,reason:'text escapes its container',container:c,box:t,containerBox:cb})}
 }
 for(const id of iconIds){
  const sid=id.slice(6);
  const st=stages.find(x=>x.id===sid);
  const parentId=(st.lane==='recovery'?'bay_':'card_')+sid;
  const ib=b.bounds[id],cb=b.bounds[parentId];
  if(!finite(ib))findings.push({id,backend:name,reason:'missing or non-finite icon geometry'});
  else if(!inside(ib,canvas,.5)||(finite(cb)&&!inside(ib,cb,1)))findings.push({id,backend:name,reason:'icon outside canvas or card',box:ib});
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
  title:'h1',
  guard_title:'h2',lane_upper:'h2',lane_lower:'h2',edge_gate_title:'h2',lane_recovery:'h2',
  ...Object.fromEntries(stages.map(s=>[s.id+'_title','h3']))
 },
 images:{
  ...Object.fromEntries(stages.map(s=>['asset_'+s.id,''])),
  tracks:'Conveyor flow schematic: selected GitHub issue (01) enters Conveyor (02) for preparation only, then Kickstart (03), Flywheel (04), and serial execution in Jog (05), which revalidates at pickup and loops back to Conveyor along a dashed refresh rail if preparation is stale. Jog hands off to Independent QA (06) and PR Handoff (07), where live-repository Flywheel ends. A prominent approval gate enforces exact-head approval before a separately authorized Merge & Reconcile receiver (08) lands work and Radar & Closeout (09) measures outcomes to feed the next cycle. Beneath a hairline divider, an off-line Recovery & Support Lane (Workhorse, Anti-Stall, Unstuck) connects back via a dashed bus to re-drive the primary engine when stalled.'
 },
 order:[
  'header','guardrails','tracks','lane_upper_box',
  'card_issue','card_conveyor','edgebox_prep','card_kickstart','card_flywheel','card_jog','edgebox_refresh',
  'lane_lower_box','card_qa','card_handoff','gate_box','card_merge','card_radar','edgebox_cycle',
  'recovery_header','bay_workhorse','bay_antistall','bay_unstuck',
  'footer','*'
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
