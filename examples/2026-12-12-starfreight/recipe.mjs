// Starfreight's offline cockpit and both image backends share one layer order.
import { toHtml } from '../../tools/render.mjs'

export const width=960, height=720
// Each key is applied once to the starting fixture. Empty means the opening view.
export const frames={intercept:'',ion:'c',exchange:'t',docking:'d',asteroids:'a'}

export function scene(f,images) {
  const children=f.layers.map(id=>({type:'img',props:{
    id,alt:'',width,height,...(images?{src:images[id]}:{}),
    style:{position:'absolute',left:0,top:0,width,height}
  }}))
  return {type:'div', props:{id:'canvas',style:{display:'flex',position:'relative',width,height},children}}
}

function embeddedFixture(f,data) {
  return JSON.stringify({...f,assets:data}).replaceAll('<','\\u003c')
}

export function interactiveDocument(f,data,script,controls) {
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Starfreight</title>
<style>
*{box-sizing:border-box}body{margin:0;color:var(--foreground,#aeedff)}
main{max-width:${width}px;margin:auto}#canvas{width:100%!important;height:auto!important;aspect-ratio:4/3;cursor:crosshair}
#canvas img{width:100%!important;height:auto!important;image-rendering:pixelated}
nav{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;padding:10px}
button{font:bold 14px monospace;background:#0c253e;border:1px solid #286799;color:#aeedff;padding:9px;cursor:pointer}
button:hover,button:focus-visible{color:#54ff99;border-color:currentColor}
</style><main>${toHtml(scene(f))}<nav aria-label="Flight controls"></nav></main>
<script>${script}
const fixture=${embeddedFixture(f,data)}
${controls}</script></html>`
}

// No control bindings or remote resources in the attract loop.
export function demoDocument(f,data,script,demo) {
  const {asteroids,...sprites}=data // Rocks are generated individually in 3D.
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Starfreight • Arcade demo</title>
<style>
body{margin:0;display:grid;place-items:center;background:#01040b;min-height:100dvh}
canvas{display:block;width:min(100%,133.333dvh);height:auto;image-rendering:pixelated}
</style>
<canvas width="${width/2}" height="${height/2}" aria-label="Starfreight, 30-second automatic flight through a starfield and asteroid belt to Vega station"></canvas>
<script>${script}
const fixture=${embeddedFixture(f,sprites)}
${demo}</script></html>`
}
