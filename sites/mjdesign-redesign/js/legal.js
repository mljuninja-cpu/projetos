/* MJ design · páginas legais: só o botão de tema e o ano */
(() => {
  const html = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const sync = () => {
    const dark = html.dataset.theme === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(b => b.setAttribute('aria-label', dark ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'));
    if (meta) meta.content = dark ? '#090909' : '#F5F4F0';
  };
  document.querySelectorAll('[data-theme-toggle]').forEach(b => b.addEventListener('click', () => {
    html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('mj-theme', html.dataset.theme); } catch (e) {}
    sync();
  }));
  sync();
  const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
