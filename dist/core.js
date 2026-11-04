export function collectionOf(product) {
  const name = product.name.toLowerCase();
  if (/ferrari|red bull|racing|mclaren|mercedes.*f1|formula/.test(name)) return 'racing';
  if (/arsenal|barcelona|barça|liverpool|manchester|madrid|bayern|chelsea|inter milan|argentina|brazil|portugal|germany|psg|ronaldinho|ronaldo|messi|football|jersey|juventus|milan|dresa/.test(name)) return 'football';
  return 'streetwear';
}
export function kindOf(product) {
  const name = product.name.toLowerCase();
  if (/tracksuit|track suit|set\b|trenerka/.test(name)) return 'sets';
  if (/jacket|windbreaker|puffer|bomber|jakne/.test(name)) return 'jackets';
  if (/hoodie|sweatshirt|crewneck|sweater|fleece|dukse|duksa/.test(name)) return 'hoodies';
  if (/shorts|pants|trousers|jeans|jogger/.test(name)) return 'bottoms';
  if (/shirt|jersey|polo|tee|maica/.test(name)) return 'tees';
  return 'other';
}
export function filterProducts(products, filter = {}, saved = []) {
  const query = (filter.q || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const result = products.filter(p => {
    if (filter.collection && collectionOf(p) !== filter.collection) return false;
    if (filter.kind && kindOf(p) !== filter.kind) return false;
    if (filter.audience && !p.categories.some(c => c.slug === filter.audience || c.slug.endsWith('-'+filter.audience) || c.name.toLowerCase() === filter.audience)) return false;
    if (filter.sale && !(p.onSale && p.regularPrice > p.price)) return false;
    if (filter.saved && !saved.includes(p.id)) return false;
    if (filter.stock && !p.inStock) return false;
    if (filter.size && !p.sizes.some(s => s.label === filter.size)) return false;
    if (filter.min !== undefined && filter.min !== '' && p.price < Number(filter.min)) return false;
    if (filter.max !== undefined && filter.max !== '' && p.price > Number(filter.max)) return false;
    if (query) {
      const haystack = (p.name + ' ' + p.categories.map(c => c.name).join(' ') + ' ' + collectionOf(p)).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      if (!query.split(/\s+/).every(word => haystack.includes(word))) return false;
    }
    return true;
  });
  if (filter.sort === 'price-low') result.sort((a,b) => a.price - b.price || b.id - a.id);
  else if (filter.sort === 'price-high') result.sort((a,b) => b.price - a.price || b.id - a.id);
  else if (filter.sort === 'name') result.sort((a,b) => a.name.localeCompare(b.name));
  return result;
}
export function normalizeBag(value, products) {
  if (!Array.isArray(value)) return [];
  const lines = new Map();
  for (const item of value.slice(0,300)) {
    if (!item || !Number.isInteger(item.id)) continue;
    const p = products.find(p => p.id === item.id);
    if (!p || !p.purchasable || !p.inStock || !Number.isFinite(p.price) || p.price <= 0) continue;
    const size = p.sizes.length ? p.sizes.find(s => s.value === item.size)?.value : 'one';
    if (!size || !Number.isFinite(item.qty) || item.qty < 1) continue;
    const key = `${p.id}:${size}`;
    const qty = Math.min(10, Math.floor(item.qty) + (lines.get(key)?.qty || 0));
    lines.set(key, { id:p.id, size, qty });
  }
  return [...lines.values()];
}
export function bagTotal(bag, products) {
  return normalizeBag(bag, products).reduce((cents,line) => cents + Math.round(products.find(p => p.id === line.id).price * 100) * line.qty, 0) / 100;
}
export function normalizeSaved(value, products) {
  return Array.isArray(value) ? [...new Set(value.filter(id => Number.isInteger(id) && products.some(p => p.id === id)))].slice(0,400) : [];
}
