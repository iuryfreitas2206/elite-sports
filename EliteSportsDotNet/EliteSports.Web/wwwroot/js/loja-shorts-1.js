
      /* ===================================================== */
      /* ABRIR PRODUTO                                        */
      /* ===================================================== */

      function abrirProduto(id, cor) {
        window.location.href = "produto.html?id=" + id + "&cor=" + cor;
      }

      /* ===================================================== */
      /* FILTROS                                              */
      /* ===================================================== */

      function filtrarProdutos(categoria, botao) {
        const produtos = document.querySelectorAll(".produto-catalogo");

        const botoes = document.querySelectorAll(".filtro-btn");

        botoes.forEach((btn) => {
          btn.classList.remove("ativo");
        });

        botao.classList.add("ativo");

        produtos.forEach((produto) => {
          if (
            categoria === "todos" ||
            produto.dataset.categoria === categoria
          ) {
            produto.style.display = "flex";
          } else {
            produto.style.display = "none";
          }
        });
      }

      /* ===================================================== */
      /* BUSCA                                                */
      /* ===================================================== */

      function buscarProdutos() {
        const busca = document
          .getElementById("campoBusca")
          .value.toLowerCase()
          .trim();

        const produtos = document.querySelectorAll(".produto-catalogo");

        produtos.forEach((produto) => {
          const nome = produto.dataset.nome.toLowerCase();

          produto.style.display = nome.includes(busca) ? "flex" : "none";
        });
      }

      /* ===================================================== */
      /* CARRINHO                                             */
      /* ===================================================== */

      function atualizarContador() {
        const carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];

        let total = 0;

        carrinho.forEach((produto) => {
          total += produto.qtd || 1;
        });

        document.getElementById("contador").innerText =
          total > 9 ? "9+" : total;
      }

      /* ===================================================== */
      /* USUÁRIO                                              */
      /* ===================================================== */

      function atualizarNomeUsuarioHeader() {
        const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));

        const nome = document.getElementById("nomeUsuario");

        const seta = document.getElementById("setaDropdown");

        if (usuario) {
          nome.innerText = usuario.nome || "Usuário";

          seta.style.display = "inline";
        } else {
          nome.innerText = "Login";

          seta.style.display = "none";
        }
      }

      function handleUsuarioClick() {
        const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));

        if (!usuario) {
          window.location.href = "Entrar.html";

          return;
        }

        document.getElementById("dropdownMenu").classList.toggle("show");
      }

      async function sair() {
        try {
            const r = await fetch("/api/logout", {method:"POST",headers:{"X-Elite-Logout":"1"}});
            if (!r.ok) throw new Error("logout");
        } catch (_) { alert("Não foi possível encerrar a sessão. Tente novamente."); return; }
        localStorage.removeItem("usuarioLogado");

        atualizarNomeUsuarioHeader();

        document.getElementById("dropdownMenu").classList.remove("show");
      }

      window.addEventListener("click", function (event) {
        const dropdown = document.getElementById("dropdownMenu");

        const usuario = document.getElementById("usuarioLogadoNome");

        if (!usuario.contains(event.target)) {
          dropdown.classList.remove("show");
        }
      });

      /* ===================================================== */
      /* PRODUTO / ESTOQUE VINDO DO SQL SERVER                     */
      /* ===================================================== */

      async function carregarShortDoBanco() {
        try {
          const resposta = await fetch("/api/produtos");

          const produtos = await resposta.json();

          if (!resposta.ok) {
            console.error("Erro ao carregar produtos:", produtos);

            return;
          }

          for (const card of document.querySelectorAll('.produto-catalogo[data-nome]')) {
            const produto = produtos.find(item => item.nome.toLowerCase().trim() === card.dataset.nome.toLowerCase().trim());
            const preco = card.querySelector('.produto-preco');
            let estoqueEl = card.querySelector('.produto-estoque');
            if (!estoqueEl && preco) {
              estoqueEl = document.createElement('span');
              estoqueEl.className = 'produto-estoque';
              preco.insertAdjacentElement('afterend', estoqueEl);
            }
            if (!produto) {
              if (preco) preco.innerText = 'Indisponível';
              if (estoqueEl) estoqueEl.innerText = 'Produto não cadastrado';
              continue;
            }
            if (preco) preco.innerText = Number(produto.preco).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
            const variacoes = produto.variacoes || [];
            const foto = variacoes.find(v => v.cor?.toLowerCase() === 'preto' && v.imagem) || variacoes.find(v => v.imagem);
            const imagem = card.querySelector('img');
            if (foto && imagem) imagem.src = foto.imagem;
            const estoque = variacoes.reduce((s, v) => s + Number(v.estoque || 0), 0);
            if (estoqueEl) {
              estoqueEl.innerText = estoque > 0 ? 'Em estoque' : 'Produto esgotado';
              estoqueEl.style.color = estoque > 0 ? '#4ade80' : '#ff5c5c';
            }
            if (estoque <= 0) {
              card.onclick = null;
              card.style.cursor = 'default';
              const botao = card.querySelector('.btn-ver-produto');
              if (botao) { botao.disabled = true; botao.innerText = 'Esgotado'; }
            }
          }
        } catch (erro) {
          console.error("Não foi possível conectar ao catálogo:", erro);
        }
      }

      window.onload = function () {
        atualizarNomeUsuarioHeader();

        atualizarContador();

        carregarShortDoBanco();
      };
    