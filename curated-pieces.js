(() => {
  const products = new Map(window.VDProducts.products.map(piece => [piece.id, piece]));
  for (const grid of document.querySelectorAll('[data-curated-pieces]')) {
    const entries = [...grid.children].map(link => ({
      fallback: link,
      piece: products.get(new URL(link.href).searchParams.get('item'))
    }));
    const render = () => grid.replaceChildren(...entries.map(({piece, fallback}) =>
      piece ? window.VDProductCards.create(piece) : fallback));
    render();
    new MutationObserver(render).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  }
})();
