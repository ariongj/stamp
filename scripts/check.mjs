import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {collectionOf,kindOf,filterProducts,normalizeBag,normalizeSaved,bagTotal} from '../dist/core.js';
const root=path.resolve('dist');
const catalog=JSON.parse(fs.readFileSync(path.join(root,'catalog.json'),'utf8'));
const products=catalog.products;
const tests=[];
function test(name,fn){fn();tests.push(name);}
test('Catalog has unique product IDs and safe official URLs',()=>{
  assert.equal(new Set(products.map(p=>p.id)).size,products.length);
  for(const p of products){assert.ok(p.url.startsWith('https://stamp-wear.com/product/'));assert.ok(p.name);assert.ok(p.price===null||Number.isFinite(p.price));}
});
test('Every referenced product image exists inside the public directory',()=>{
  for(const p of products)for(const image of p.images){const target=path.resolve(root,image.src);assert.ok(target.startsWith(root+path.sep));assert.ok(fs.statSync(target).size>0);}
});
test('Streetwear hoodie does not inherit an unrelated football category',()=>assert.equal(collectionOf(products.find(p=>p.id===4073)),'streetwear'));
test('Arsenal tracksuit and Ferrari racing jacket are organized correctly',()=>{assert.equal(collectionOf(products.find(p=>p.id===4079)),'football');assert.equal(collectionOf(products.find(p=>p.id===2957)),'racing');assert.equal(kindOf(products.find(p=>p.id===4079)),'sets');});
test('Search supports multiple words and case-insensitive matching',()=>{
  const found=filterProducts(products,{q:'NIKE NOCTA GREY'});assert.ok(found.some(p=>p.id===4073));assert.ok(found.every(p=>/nike/i.test(p.name)&&/nocta/i.test(p.name)));
});
test('Combined collection, price, size, and stock filters constrain results',()=>{
  const found=filterProducts(products,{collection:'racing',max:'50',size:'M',stock:true});assert.ok(found.length>0);assert.ok(found.every(p=>collectionOf(p)==='racing'&&p.price<=50&&p.inStock&&p.sizes.some(s=>s.label==='M')));
});
test('Source Unisex child categories are reachable',()=>assert.ok(filterProducts(products,{audience:'unisex'}).some(p=>p.id===4073)));
test('Price sorting and no-result state work',()=>{
  const found=filterProducts(products,{sort:'price-low'});assert.ok(found.every((p,i)=>i===0||found[i-1].price<=p.price));assert.equal(filterProducts(products,{q:'thisproductdoesnotexistxzzz'}).length,0);
});
test('A bag rejects unknown products, fake sizes, unavailable products, and corrupt quantities',()=>{
  const product=products.find(p=>p.id===4079);assert.deepEqual(normalizeBag([{id:-1,size:'small',qty:1},{id:product.id,size:'not-a-size',qty:1},{id:product.id,size:'small',qty:-2},{id:product.id,size:'small',qty:NaN}],products),[]);
  const unavailable=products.find(p=>!p.inStock);assert.deepEqual(normalizeBag([{id:unavailable.id,size:unavailable.sizes[0]?.value||'one',qty:1}],products),[]);
});
test('Duplicate bag variants merge, quantity is bounded, and saved prices are ignored',()=>{
  const normalized=normalizeBag([{id:4079,size:'small',qty:3,price:0.01},{id:4079,size:'small',qty:20},{id:4079,size:'medium',qty:2}],products);
  assert.equal(normalized.length,2);assert.equal(normalized[0].qty,10);assert.equal(bagTotal(normalized,products),960);assert.equal(bagTotal([{id:4079,size:'small',qty:1,price:1}],products),80);
});
test('Wishlist removes invalid and duplicate entries',()=>assert.deepEqual(normalizeSaved([4079,4079,-1,'4079'],products),[4079]));
test('Public HTML keeps a private preview unindexed and has no remote embedded resources',()=>{
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.match(html,/name="robots" content="noindex,nofollow"/);assert.equal(/<(?:script|img)[^>]+src="https?:/.test(html),false,'Remote embedded resource found');assert.equal(/<link[^>]+rel="(?:stylesheet|preload|preconnect)"[^>]+href="https?:/.test(html),false,'Remote resource link found');assert.equal(/on(?:click|error|load)\s*=/i.test(html),false,'Inline event handler found');
});
const report={checkedAt:new Date().toISOString(),productCount:products.length,imageReferences:products.reduce((n,p)=>n+p.images.length,0),passed:tests.length,tests};
fs.mkdirSync('qa',{recursive:true});fs.writeFileSync('qa/checks.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
