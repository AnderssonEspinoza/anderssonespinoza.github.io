import './banner.css';
const en = new URLSearchParams(location.search).get('lang') === 'en';
const bar = document.createElement('div');
bar.className = 'portfolio-demo-bar';
bar.innerHTML = `<a href="../../${en ? 'en.html' : 'index.html'}#portfolios">${en ? 'Back to portfolio' : 'Volver al portafolio'}</a><span>${en ? 'Demo · Fictional data · Saved in this browser' : 'Demo · Datos ficticios · Guardado en este navegador'}</span><button type="button">${en ? 'Reset demo' : 'Reiniciar demo'}</button>`;
document.body.prepend(bar);
bar.querySelector('button').addEventListener('click', () => {
  if (!confirm(en ? 'Reset the demo and remove your changes?' : '¿Reiniciar los datos de la demo y eliminar tus cambios?')) return;
  const segments = location.pathname.split('/').filter(Boolean);
  const app = segments[segments.indexOf('demos') + 1];
  for (const key of Object.keys(localStorage)) if (key.startsWith('portfolio-demo-' + app + '-')) localStorage.removeItem(key);
  location.reload();
});
