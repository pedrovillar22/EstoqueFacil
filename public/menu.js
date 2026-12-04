(function () {
  const links = [
    { href: '/dashboard.html', texto: 'Dashboard' },
    { href: '/produtos.html', texto: 'Produtos' },
    { href: '/estoque.html', texto: 'Entrada de estoque' },
    { href: '/vendas.html', texto: 'Vendas' },
    { href: '/reposicao.html', texto: 'Reposição' },
    { href: '/historico.html', texto: 'Histórico' },
    { href: '/assistente.html', texto: 'Assistente IA' },
    { href: '/planos.html', texto: 'Planos' },
  ];

  function montarLink(l) {
    const ativo = window.location.pathname === l.href ? ' class="ativo"' : '';
    return '<a href="' + l.href + '"' + ativo + '>' + l.texto + '</a>';
  }

  const itens = links.map(montarLink).join('');

  // Marca a página no body (ex.: pagina-reposicao) para estilos específicos de cada tela
  document.body.classList.add(
    'pagina-' + (window.location.pathname.replace('/', '').replace('.html', '') || 'inicio')
  );

  const topo = document.createElement('header');
  topo.className = 'topo';
  topo.innerHTML =
    '<span class="logo">EstoqueFácil</span>' +
    '<nav id="menu-principal">' + itens + '</nav>' +
    '<span class="usuario" id="nome-usuario"></span>' +
    '<button class="sair" id="botao-sair">Sair</button>' +
    '<button class="hamburguer" id="botao-menu" aria-label="Abrir menu">☰</button>';
  document.body.insertBefore(topo, document.body.firstChild);

  document.getElementById('botao-menu').addEventListener('click', () => {
    document.getElementById('menu-principal').classList.toggle('aberto');
  });

  fetch('/api/me')
    .then((r) => r.json())
    .then((usuario) => {
      document.getElementById('nome-usuario').textContent = usuario.nome;
      if (usuario.perfil === 'administrador') {
        document
          .getElementById('menu-principal')
          .insertAdjacentHTML('beforeend', montarLink({ href: '/usuarios.html', texto: 'Usuários' }));
      }
    });

  document.getElementById('botao-sair').addEventListener('click', async () => {
    await fetch('/api/logout', { method: 'POST' });
    window.location.href = '/login.html';
  });

  // Coloca o nome da coluna em cada célula (usado só pelo layout em cartões no celular)
  function rotularTabelas() {
    document.querySelectorAll('table').forEach((tabela) => {
      const nomes = Array.from(tabela.querySelectorAll('thead th')).map((th) => th.textContent.trim());
      tabela.querySelectorAll('tbody tr').forEach((linha) => {
        Array.from(linha.children).forEach((celula, i) => {
          if (celula.colSpan > 1 || celula.hasAttribute('data-label')) return;
          celula.setAttribute('data-label', nomes[i] || '');
        });
      });
    });
  }
  new MutationObserver(rotularTabelas).observe(document.body, { childList: true, subtree: true });
  rotularTabelas();
})();