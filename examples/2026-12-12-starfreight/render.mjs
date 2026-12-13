import fs from 'node:fs/promises'
import path from 'node:path'
import { launchPlaywright, renderSatori, renderPlaywright } from '../../tools/render.mjs'
import { publishForReview } from '../../tools/review.mjs'

import { createHash } from 'node:crypto'
import { width, height, frames, scene, interactiveDocument, demoDocument } from './recipe.mjs'

const here=import.meta.dirname
const read=name=>fs.readFile(path.join(here,name))
const f=JSON.parse(await read('fixture.json'))
const dir=path.join(here,'renders')
await fs.mkdir(dir,{recursive:true})
const script=await read('cockpit.js')
const controls=await read('controls.js')
const font=await fs.readFile(new URL('../../tools/fonts/neo-mirai/AzeretMono-Medium.ttf',import.meta.url))
const fonts={regular:font,bold:font}
const data={}
for(const [id,file] of Object.entries(f.assets)) {
  if (!/^assets\/[a-z0-9_-]+\.png$/.test(file)) throw Error('Use a local sprite under assets/')
  data[id]='data:image/png;base64,'+(await read(file)).toString('base64')
}
const out=name=>path.join(dir,name)
const play=out('Starfreight.html')
const demo=out('Starfreight-Demo.html')
await fs.writeFile(demo,demoDocument(f,data,script,await read('demo.js')))
const files=[demo,play]
const html=interactiveDocument(f,data,script,controls)
await fs.writeFile(play,html)
const browser=await launchPlaywright()
try {
  const context=await browser.newContext({viewport:{width,height}})
  const page=await context.newPage()
  for (const [name,key] of Object.entries(frames)) {
    // Start each comp in its own document so reordering frames cannot change it.
    await page.goto('about:blank')
    await page.setContent(html)
    await page.evaluate(()=>ready)
    if (key) await page.keyboard.press(key)
    const layers=await page.evaluate(()=>Object.fromEntries([...document.images].map(i=>[i.id,i.src])))
    const layout=scene(f,layers)
    const a=await renderSatori(layout,fonts,width,height,'Azeret Mono')
    const b=await renderPlaywright(context,layout,fonts,width,height,'Azeret Mono')
    await fs.writeFile(out(name+'-satori.png'),a.png)
    await fs.writeFile(out(name+'.png'),b.png)
    files.push(out(name+'.png'))
  }
} finally {await browser.close()}
const sha256={}
for (const file of ['fixture.json','demo.js','renders/Starfreight-Demo.html','recipe.mjs','cockpit.js','controls.js','render.mjs',
  ...Object.values(f.assets),'renders/Starfreight.html',
  ...Object.keys(frames).flatMap(name=>[`renders/${name}.png`,`renders/${name}-satori.png`])]) {
  sha256[file]=createHash('sha256').update(await read(file)).digest('hex')
}
const receipt={width,height,layers:f.layers,backends:['playwright','satori'],sha256}
await fs.writeFile(path.join(here,'verification.json'),JSON.stringify(receipt,null,2)+'\n')
await publishForReview('starfreight',files,{note:'Starfreight • Open Starfreight-Demo for a 30-second loop or Starfreight for controls. Fictional market. Nano Banana 3 art via Higgsfield.'})
