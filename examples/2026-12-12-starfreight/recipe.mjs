// Starfreight's offline cockpit and both image backends share one layer order.
import { toHtml } from '../../tools/render.mjs'

export const width=960, height=720
// Each key is applied once to the starting fixture. Empty means the opening view.
export const frames={intercept:'',ion:'c',exchange:'t'}

export function scene(f,images) {
  const children=f.layers.map(id=>({type:'img',props:{
    id,alt:'',width,height,...(images?{src:images[id]}:{}),
    style:{position:'absolute',left:0,top:0,width,height}
  }}))
  return {type:'div', props:{id:'canvas',style:{display:'flex',position:'relative',width,height},children}}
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
const fixture=${JSON.stringify({...f,assets:data}).replaceAll('<','\\u003c')}
${controls}</script></html>`
}
