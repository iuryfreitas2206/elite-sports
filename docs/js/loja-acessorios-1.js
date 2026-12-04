
      /* ===================================================== */
      /* ABRIR PRODUTO                                        */
      /* ===================================================== */

      function abrirProduto(id) {
        window.location.href = "produto.html?id=" + id;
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

      /* ===================================================== */
      /* FECHA DROPDOWN CLICANDO FORA                         */
      /* ===================================================== */

      window.addEventListener("click", function (event) {
        const dropdown = document.getElementById("dropdownMenu");

        const usuario = document.getElementById("usuarioLogadoNome");

        if (!usuario.contains(event.target)) {
          dropdown.classList.remove("show");
        }
      });

      /* ===================================================== */
      /* CARREGAMENTO                                         */
      /* ===================================================== */

      /* ===================================================== */
      /* ACESSÓRIOS VINDO DO SQL SERVER                            */
      /* ===================================================== */

      async function carregarAcessoriosDoBanco() {
        try {
          const resposta = await fetch("/api/produtos");

          const produtosBanco = await resposta.json();

          if (!resposta.ok) {
            console.error("Erro ao carregar acessórios:", produtosBanco);

            return;
          }

          const mapaNomes = {
            "bola elite nations": "Bola Elite Nations",

            "bola elite stars": "Bola Elite Stars",

            "bola elite pro": "Bola Elite Pro",

            "garrafa esportiva elite": "Garrafa Esportiva Elite 750ml",

            "bolsa esportiva elite": "Bolsa Esportiva Elite",

            "mochila esportiva elite": "Mochila Esportiva Elite",

            "meia esportiva elite": "Meia Esportiva Elite",
          };

          const cards = document.querySelectorAll(".produto-catalogo");

          cards.forEach((card) => {
            const nomeCard = card.dataset.nome.toLowerCase().trim();

            const nomeBanco = mapaNomes[nomeCard];

            if (!nomeBanco) {
              return;
            }

            const produto = produtosBanco.find(
              (item) =>
                item.nome.toLowerCase().trim() ===
                nomeBanco.toLowerCase().trim(),
            );

            if (!produto) {
              console.warn("Produto não encontrado no SQL Server:", nomeBanco);

              return;
            }

            /* ==========================================
               PREÇO
               ========================================== */

            const precoEl = card.querySelector(".produto-preco");

            if (precoEl) {
              precoEl.innerText = Number(produto.preco).toLocaleString(
                "pt-BR",
                {
                  style: "currency",
                  currency: "BRL",
                },
              );
            }

            /* ==========================================
               ESTOQUE TOTAL
               ========================================== */

            const estoqueTotal = produto.variacoes.reduce((total, variacao) => {
              return total + Number(variacao.estoque || 0);
            }, 0);

            let estoqueEl = card.querySelector(".produto-estoque");

            if (!estoqueEl) {
              estoqueEl = document.createElement("span");

              estoqueEl.className = "produto-estoque";

              if (precoEl) {
                precoEl.insertAdjacentElement("afterend", estoqueEl);
              }
            }

            /* ==========================================
               DISPONIBILIDADE
               ========================================== */

            const botao = card.querySelector(".btn-ver-produto");

            if (estoqueTotal > 0) {
              estoqueEl.innerText = "Em estoque";

              estoqueEl.style.color = "#4ade80";

              if (botao) {
                botao.disabled = false;

                botao.style.opacity = "1";

                botao.style.cursor = "pointer";
              }
            } else {
              estoqueEl.innerText = "Produto esgotado";

              estoqueEl.style.color = "#ff5c5c";

              if (botao) {
                botao.disabled = true;

                botao.style.opacity = "0.45";

                botao.style.cursor = "not-allowed";
              }
            }
          });
        } catch (erro) {
          console.error("Erro ao carregar acessórios do SQL Server:", erro);
        }
      }

window.addEventListener(
    "load",
    function() {

        atualizarNomeUsuarioHeader();

        atualizarContador();

        carregarAcessoriosDoBanco();

    }
);
    