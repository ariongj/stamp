import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const decode = value => String(value ?? '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&apos;', "'").replaceAll('&ndash;', '–').replaceAll('&mdash;', '—').replaceAll('&nbsp;', ' ');
const raw = (await Promise.all([1,2].map(async n => JSON.parse((await fs.readFile(path.join(root, `evidence/products-page-${n}.json`), 'utf8')).replace(/^\uFEFF/,''))))).flat();
const downloads = [];
const manifest = [];
const sizes = {'extra-small':'XS','small':'S','medium':'M','large':'L','extra-large':'XL','extra-extra-large':'XXL','extra-extra-extra-large':'XXXL'};
const rank = ['XS','S','M','L','XL','XXL','XXXL'];
const products = raw.map((p,index) => {
  const pics = p.images.slice(0,index<24 ? 2 : 1).map((pic,j) => {
    const remote = pic.thumbnail || pic.src;
    const ext = path.extname(new URL(remote).pathname).toLowerCase() || '.jpg';
    const local = `assets/products/${p.id}-${j+1}${ext}`;
    downloads.push({url:remote,local,productId:p.id,original:pic.src});
    return {src:local,alt:decode(pic.alt || p.name),original:pic.src};
  });
  const sizeAttr = p.attributes.find(a=> /size|madh/i.test(a.name));
  const terms = (sizeAttr?.terms || []).map(t=>({label:sizes[t.slug] || decode(t.name),value:t.slug,name:decode(t.name)})).sort((a,b)=>{const x=rank.indexOf(a.label),y=rank.indexOf(b.label);return (x<0?100:x)-(y<0?100:y)});
  return {id:p.id,name:decode(p.name),slug:p.slug,url:p.permalink,type:p.type,price:Number(p.prices.price)/10**p.prices.currency_minor_unit,regularPrice:Number(p.prices.regular_price)/10**p.prices.currency_minor_unit,onSale:p.on_sale,inStock:p.is_in_stock,purchasable:p.is_purchasable,currency:p.prices.currency_code,categories:p.categories.map(c=>({id:c.id,name:decode(c.name),slug:c.slug})),attributes:p.attributes.map(a=>({name:decode(a.name),taxonomy:a.taxonomy,terms:a.terms.map(t=>({name:decode(t.name),slug:t.slug}))})),sizes:terms,variations:p.variations.map(v=>({id:v.id,attributes:v.attributes})),image:pics[0]?.src || null,images:pics};
});
downloads.push(
  {url:'https://stamp-wear.com/wp-content/uploads/2023/11/output-onlinepngtools-1.png',local:'assets/logo-dark.png'},
  {url:'https://stamp-wear.com/wp-content/uploads/2023/11/output-onlinepngtools.png',local:'assets/logo-light.png'},
  {url:'https://stamp-wear.com/wp-content/uploads/2026/06/ChatGPT-Image-Jun-10_-2026_-02_07_17-PM.png',local:'assets/banner-current-1.png'},
  {url:'https://stamp-wear.com/wp-content/uploads/2026/06/d60caaa0-f8fd-44b8-82fe-003646409f84.png',local:'assets/banner-current-2.png'}
);
await fs.mkdir(path.join(root,'dist/assets/products'),{recursive:true});
let index = 0;
const failures=[];
await Promise.all(Array.from({length:6}, async () => {
  while(index<downloads.length) {
    const item = downloads[index++];
    const target = path.join(root,'dist',item.local);
    try {
      const res=await fetch(item.url,{signal:AbortSignal.timeout(45000)});
      if(!res.ok)throw new Error(`HTTP ${res.status}`);
      const bytes=Buffer.from(await res.arrayBuffer());
      await fs.writeFile(target,bytes);
      manifest.push({...item,bytes:bytes.length,contentType:res.headers.get('content-type')});
    } catch(error) { failures.push({...item,error:error.message}); }
  }
}));
const capturedAt = new Date().toISOString();
const catalog = {source:'https://stamp-wear.com/',sourceApi:'https://stamp-wear.com/wp-json/wc/store/v1/products',capturedAt,currency:'EUR',availabilityNote:'Static public catalog snapshot. Declared size options are not per-variation stock guarantees. Confirm final price, availability and delivery in the official shop.',products};
await fs.writeFile(path.join(root,'dist/catalog.json'),JSON.stringify(catalog,null,2));
await fs.writeFile(path.join(root,'evidence/asset-manifest.json'),JSON.stringify({capturedAt,assets:manifest,failures},null,2));
console.log(JSON.stringify({products:products.length,downloaded:manifest.length,failed:failures.length,bytes:manifest.reduce((n,x)=>n+x.bytes,0),missingProductImages:products.filter(p=>!p.image).map(p=>p.id),failures},null,2));
