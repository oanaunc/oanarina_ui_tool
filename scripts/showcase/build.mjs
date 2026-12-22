// Writes the example projects as .oui files. Needs the dev server (npm run dev).
//   node scripts/showcase/build.mjs <folder of pictures> <output folder> [browser executable]
import {chromium} from '@playwright/test';import fs from 'node:fs';import path from 'node:path';
const [pictures,out,executablePath]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const img=Object.fromEntries(fs.readdirSync(pictures).filter(f=>f.endsWith('.jpg')).map(f=>[f.slice(0,-4),'data:image/jpeg;base64,'+fs.readFileSync(path.join(pictures,f),'base64')]));
const browser=await chromium.launch(executablePath?{executablePath}:{}),page=await browser.newPage();
await page.goto((process.env.FORMA_URL??'http://127.0.0.1:5173')+'/');
await page.evaluate(source=>{const url=location.origin;window.__showcase=new Function('img',source.replace(/import\('\//g,`import('${url}/`).replace('export async function build','return (async function build')+')(img)');},fs.readFileSync(new URL('./designs.js',import.meta.url),'utf8'));
const files=await page.evaluate(img=>window.__showcase(img),img);
for(const [name,data] of Object.entries(files)){fs.writeFileSync(path.join(out,name+'.oui'),data);console.log(name,data.length);}
await browser.close();
