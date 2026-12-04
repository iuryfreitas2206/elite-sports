(() => {
  const originalFetch = window.fetch.bind(window);
  const msg = 'Login, cadastro e pedidos exigem o servidor C# e o SQL Server em execucao local.';
  try { localStorage.removeItem('usuarioLogado'); } catch (_) {}
  window.fetch = function(input, options) {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url, location.href);
    const method = String(options?.method || input?.method || 'GET').toUpperCase();
    if (/\/api\/produtos\/?$/i.test(url.pathname) && method === 'GET' && url.origin === location.origin) {
      return originalFetch(new URL('./catalogo.json', location.href), {cache: 'no-cache'});
    }
    if (/\/api(?:\/|$)/i.test(url.pathname)) {
      return Promise.resolve(new Response(JSON.stringify({mensagem: msg}), {status:503,headers:{'Content-Type':'application/json'}}));
    }
    return originalFetch(input, options);
  };
  document.addEventListener('DOMContentLoaded', () => {
    const aviso = document.createElement('div');
    aviso.style.cssText = 'background:#191225;color:#e5d9ff;text-align:center;padding:8px 12px;font:13px Arial,sans-serif;';
    aviso.textContent = 'Catálogo publicado a partir do SQL Server. Estoque não atualizado em tempo real.';
    document.body.insertBefore(aviso,document.body.firstChild);
    if (/\/(entrar|minha-conta|meus-pedidos)\.html$/i.test(location.pathname)) {
      aviso.textContent = msg;
      document.querySelectorAll('input, textarea, select').forEach(el => { el.disabled = true; });
      document.addEventListener('submit', ev => { ev.preventDefault(); ev.stopImmediatePropagation(); alert(msg); }, true);
    }
    if (/\/carrinhos\.html$/i.test(location.pathname)) {
      window.finalizarCompra = () => alert(msg);
      window.confirmarCompraSite = () => alert(msg);
      window.registrarPedidoConfirmado = () => alert(msg);
    }
  });
})();