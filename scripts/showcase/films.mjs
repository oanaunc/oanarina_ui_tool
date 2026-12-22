// Writes plan.json: the store pictures and the films, for the projects in one folder.
//   node scripts/showcase/films.mjs <projects folder>
import fs from 'node:fs';
const folder=process.argv[2],engine=fs.readFileSync(new URL('film.js',import.meta.url),'utf8');
const ids=project=>{const out={};for(const p of JSON.parse(fs.readFileSync(`${folder}/${project}`,'utf8')).pages)for(const n of p.nodes){out[n.name]??=n.id;if(n.text)out[n.text.replace(/\n/g,' ')]??=n.id;}return out;};
const pre="const no=[...document.querySelectorAll('button')].find(b=>b.textContent==='Not now');if(no)no.click();const nap=n=>new Promise(r=>setTimeout(r,n));const fit=async()=>{await window.__studioCommand('deselect');await window.__studioCommand('fit');await nap(300)};const row=t=>[...document.querySelectorAll('[data-layer-id]')].find(e=>e.textContent.trim()===t)?.click();const tab=t=>[...document.querySelectorAll('[role=tab],button')].find(e=>e.textContent.trim()===t)?.click();";
const films={
 design:['shop.oui',function*(f){
  const at=[f.point('Home')[0]+40,f.point('Home',.5,.17)[1]];yield* f.wait(14);yield* f.zoom(at,2.05,34);yield* f.wait(6);
  yield* f.deep('Card / Shell lounge',.16,.5);yield* f.wait(8);
  yield* f.focus('Fill 1 color value');yield* f.type('F3C9B5');yield* f.key('return');yield* f.wait(16);
  yield* f.focus('Radius');yield* f.type('72');yield* f.key('return');yield* f.wait(16);
  yield* f.deep('Headline',.4,.3);yield* f.double('Headline',.4,.3);yield* f.wait(6);yield* f.key('select-all');yield* f.type('Sit down.');yield* f.key('return');yield* f.type('Stay a while.');yield* f.wait(8);yield* f.key('escape');yield* f.wait(8);
  yield* f.zoom(at,1/2.05,34);yield* f.run('deselect');yield* f.wait(24);
 }],
 prototype:['shop.oui',function*(f){
  yield* f.wait(12);yield* f.click(f.button('Prototype'));yield* f.wait(26);
  yield* f.click(f.button('Present prototype'));yield* f.wait(26);
  const shown=n=>[...document.querySelectorAll(`[data-node-id="${window.__ids[n]}"],[data-present-id="${window.__ids[n]}"]`)].filter(e=>!e.closest('#forma-design-canvas')).at(-1);
  window.__shown=shown;
  yield* f.click(shown('Card / Shell lounge')||[800,420]);yield* f.wait(34);
  yield* f.click(shown('Button / Primary')||[800,790]);yield* f.wait(44);
 }],
 whiteboard:['board.oui',function*(f){
  yield* f.wait(14);
  yield* f.drag(f.point('Ready for spring?'),f.point('Ready for spring?').map((v,i)=>i?v+40:v+20),26);yield* f.wait(10);
  yield* f.type('s');yield* f.move([322,712],22);yield* f.wait(6);yield* f.click([322,712]);yield* f.wait(8);
  yield* f.type('Film the workshop, sawdust and all.');yield* f.wait(6);yield* f.key('escape');yield* f.wait(10);
  yield* f.drag([322,712],[505,712],22);yield* f.run('deselect');yield* f.wait(34);
 }],
 slides:['deck.oui',function*(f){
  yield* f.wait(16);
  for(const n of ['Go to slide 2: The site','Go to slide 3: Light','Go to slide 4: Materials']){yield* f.click(f.button(n));yield* f.wait(22);}
  yield* f.click(f.button('Go to slide 1: House on the hill'));yield* f.wait(10);
  yield* f.click(f.button('Present slides'));yield* f.wait(30);
  for(let i=0;i<4;i++){yield* f.key('right');yield* f.wait(36);}
 }]
};
const plan=[
 {name:'1-design',project:'shop.oui',script:pre+"tab('Design');await fit();row('Website home')"},
 {name:'2-prototype',project:'shop.oui',script:pre+"await fit();tab('Prototype')"},
 {name:'3-slides',project:'deck.oui',script:pre},
 {name:'4-whiteboard',project:'board.oui',script:pre+"await nap(200);tab('Design');await fit()"},
 {name:'5-travel',project:'trips.oui',script:pre+"await fit();row('Bucharest')"},
 ...Object.entries(films).map(([name,[project,film]])=>({name:'film-'+name,project,script:pre+(project==='deck.oui'?'':"tab('Design');await fit()"),film:`window.__ids=${JSON.stringify(ids(project))};${engine};document.activeElement?.blur();window.__roll(${film.toString()})`}))
];
fs.writeFileSync(`${folder}/plan.json`,JSON.stringify(plan));console.log(plan.map(p=>p.name).join(' '));
