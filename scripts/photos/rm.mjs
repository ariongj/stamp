// node rm.mjs OUTDIR maxpx files…  → mask PNG (alpha) at the picture's working size
import {removeBackground} from '@imgly/background-removal-node'; import sharp from 'sharp'; import {basename} from 'path'; import {pathToFileURL} from 'url';
const [,,out,px,...files]=process.argv;
for(const f of files){ const t=Date.now(); const buf=await sharp(f).resize(+px,+px,{fit:'inside',withoutEnlargement:true}).png().toBuffer(); const b=await removeBackground(new Blob([buf],{type:'image/png'}),{model:'medium',output:{format:'image/png'}}); const n=basename(f).replace(/\.\w+$/,'').slice(0,13); await sharp(Buffer.from(await b.arrayBuffer())).png().toFile(`${out}/${n}.png`); console.log(n,Date.now()-t+'ms'); }
