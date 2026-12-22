/**
 * The picture of a piece flies in an arc into the bag in the header, and the bag jumps. Pure decoration: the cart is
 * already updated when this runs, nothing waits for it. Returns how long it takes (0 with reduced motion).
 */
export function flyToCart(from: Element | null, src: string): number {
  const bag = document.querySelector('[data-cart-icon]');
  if (!from || !bag || !src || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('animate' in from)) return 0;
  const a = from.getBoundingClientRect();
  const b = bag.getBoundingClientRect();
  const size = Math.min(a.width, 260);
  const x0 = a.left + a.width / 2 - size / 2;
  const y0 = a.top + a.height / 2 - size / 2;
  const x1 = b.left + b.width / 2 - size / 2;
  const y1 = b.top + b.height / 2 - size / 2;
  const el = document.createElement('div');
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `position:fixed;left:0;top:0;width:${size}px;height:${size}px;z-index:90;pointer-events:none;border-radius:10px;overflow:hidden;box-shadow:0 30px 60px -20px rgb(0 0 0/.5);will-change:transform`;
  const img = document.createElement('img');
  img.src = src;
  img.alt = '';
  img.style.cssText = 'width:100%;height:100%;object-fit:cover';
  el.append(img);
  document.body.append(el);
  const duration = 720;
  const lift = Math.min(160, Math.max(60, Math.abs(y1 - y0) * 0.25));
  const at = (t: number, s: number, r: number) => ({
    transform: `translate(${x0 + (x1 - x0) * t}px, ${y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * lift}px) scale(${s}) rotate(${r}deg)`,
  });
  el.animate(
    [{ ...at(0, 1, 0), opacity: 1 }, { ...at(0.12, 1.06, -4), opacity: 1 }, { ...at(0.55, 0.5, 10), opacity: 1 }, { ...at(1, 0.06, 28), opacity: 0.4 }],
    { duration, easing: 'cubic-bezier(.5,0,.3,1)' },
  ).onfinish = () => {
    el.remove();
    bag.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.45) rotate(-12deg)' }, { transform: 'scale(.88) rotate(6deg)' }, { transform: 'scale(1)' }], { duration: 480, easing: 'ease-out' });
    for (let i = 0; i < 10; i++) {
      const p = document.createElement('span');
      const ang = (i / 10) * Math.PI * 2;
      p.style.cssText = `position:fixed;left:${b.left + b.width / 2 - 3}px;top:${b.top + b.height / 2 - 3}px;width:6px;height:6px;z-index:90;pointer-events:none;background:var(--color-brand-${i % 2 ? 500 : 600})`;
      document.body.append(p);
      p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * 38}px, ${Math.sin(ang) * 38}px) scale(.2) rotate(200deg)`, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = () => p.remove();
    }
  };
  return duration;
}
