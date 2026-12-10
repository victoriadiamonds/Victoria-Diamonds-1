/* Homepage: curated product rail built from the shared registry. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const registry = window.VDProducts;
  const cards = window.VDProductCards;
  const rail = document.getElementById('featuredRail');
  if (!registry || !cards || !rail) return;
  const ids = ['ds_s_aurelia', 'fb_m_lumiere_eternity', 'aura_amelie_heart_pendant', 'aura_oriana_oval_earrings', 'fb_m_luminous', 'sl_b_diamond_paperclip_link_bracelet', 'mens_foundry_link_bracelet', 'tennis_oval_riviere'];
  const render = () => {
    rail.replaceChildren(...ids.map(id => registry.products.find(product => product.id === id)).filter(Boolean).map((product,index) => {
      const card = cards.create(product,index<4);
      card.classList.add('rail__item');
      return card;
    }));
  };
  render();
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  const step = direction => rail.scrollBy({ left: direction * Math.max(rail.clientWidth * 0.8, 260), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  document.querySelector('[data-rail-prev]')?.addEventListener('click', () => step(-1));
  document.querySelector('[data-rail-next]')?.addEventListener('click', () => step(1));
  rail.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
  });
});
