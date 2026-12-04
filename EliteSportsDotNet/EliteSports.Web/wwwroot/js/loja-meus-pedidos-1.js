
      /* =========================================================
   USUÁRIO
   ========================================================= */

      function carregarUsuario() {
        const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));

        if (!usuario) {
          window.location.href = "Entrar.html";

          return;
        }

        document.getElementById("nomeTopo").innerText =
          usuario.nome || "Usuário";
      }

      async function carregarPedidos() {
        const lista = document.getElementById("listaPedidos");

        const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));

        // Se não estiver logado
        if (!usuario || !usuario.id_usuario) {
          window.location.href = "Entrar.html";

          return;
        }

        lista.innerHTML = "";

        try {
          // ==========================================
          // BUSCA PEDIDOS NO SQL SERVER
          // ==========================================

          const resposta = await fetch(
            `/api/pedidos/usuario/${usuario.id_usuario}`,
          );

          const pedidos = await resposta.json();

          if (resposta.status === 401) {

            localStorage.removeItem("usuarioLogado");

            window.location.href = "Entrar.html";

            return;

          }

          if (!resposta.ok) {
            alert(
              pedidos.mensagem || "Não foi possível carregar seus pedidos.",
            );

            return;
          }

          // ==========================================
          // NENHUM PEDIDO
          // ==========================================

          if (pedidos.length === 0) {
            lista.innerHTML = `

                <div class="pedido-vazio">

                    <i class="ri-shopping-bag-line"></i>

                    <h3>
                        Você ainda não possui pedidos.
                    </h3>

                    <p>
                        Quando você finalizar uma compra,
                        ela aparecerá aqui.
                    </p>

                    <button
                        onclick="window.location.href='index.html'"
                    >
                        Ver produtos
                    </button>

                </div>

            `;

            return;
          }

          // ==========================================
          // MOSTRA OS PEDIDOS
          // ==========================================

          pedidos.forEach((pedido) => {
            const div = document.createElement("div");

            div.className = "linha-pedido";

            let itensHTML = "";

            // ======================================
            // PRODUTOS
            // ======================================

            pedido.itens.forEach((item) => {
              const preco = Number(item.preco_unitario).toLocaleString(
                "pt-BR",
                {
                  style: "currency",
                  currency: "BRL",
                },
              );

              const tamanho = item.tamanho || "Único";

              const cor = item.cor || "Única";

              const imagemHTML = item.imagem
                ? `
                            <img
                                src="${item.imagem}"
                                alt="${item.nome_produto}"
                            >
                        `
                : `
                            <i class="ri-shopping-bag-line"></i>
                        `;

              itensHTML += `

                    <div class="item-pedido">

                        <div class="item-pedido-imagem">

                            ${imagemHTML}

                        </div>


                        <div class="item-pedido-info">

                            <strong>
                                ${item.nome_produto}
                            </strong>


                            <span class="item-pedido-preco">

                                ${preco}

                            </span>


                            <div class="item-pedido-detalhes">

                                <span>
                                    Cor: ${cor}
                                </span>

                                <span>
                                    Tamanho: ${tamanho}
                                </span>

                                <span>
                                    Quantidade: ${item.quantidade}
                                </span>

                            </div>

                        </div>

                    </div>

                `;
            });

            // ======================================
            // DATA
            // ======================================

            const dataPedido = new Date(pedido.data_pedido).toLocaleDateString(
              "pt-BR",
            );

            // ======================================
            // TOTAL
            // ======================================

            const total = Number(pedido.valor_total).toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            });

            // ======================================
            // CARD
            // ======================================

            div.innerHTML = `

                <div class="pedido-cabecalho">


                    <div class="pedido-cabecalho-info">


                        <span class="pedido-numero">

                            Pedido #${pedido.id_pedido}

                        </span>


                        <span class="pedido-data">

                            Realizado em ${dataPedido}

                        </span>


                    </div>


                    <span
                        class="status-pedido ${classeStatus(pedido.status)}"
                    >

                        ${pedido.status}

                    </span>


                </div>


                <div class="pedido-itens">

                    ${itensHTML}

                </div>


                <div class="pedido-rodape">


                    <span class="pedido-total-label">

                        Total do pedido

                    </span>


                    <strong class="pedido-total">

                        ${total}

                    </strong>


                </div>

            `;

            lista.appendChild(div);
          });
        } catch (erro) {
          console.error("Erro ao carregar pedidos:", erro);

          alert("Não foi possível conectar com o servidor.");
        }
      }

      /* =========================================================
         STATUS
      /========================================================= */

      function classeStatus(status) {
        if (!status) {
          return "processando";
        }

        const texto = status.toLowerCase();

        if (texto.includes("entregue")) {
          return "entregue";
        }

        if (texto.includes("trânsito") || texto.includes("transito")) {
          return "transito";
        }

        return "processando";
      }

      /* =========================================================
   SAIR
   ========================================================= */

      async function sairConta() {
        try {
            const r = await fetch("/api/logout", {method:"POST",headers:{"X-Elite-Logout":"1"}});
            if (!r.ok) throw new Error("logout");
        } catch (_) { alert("Não foi possível encerrar a sessão. Tente novamente."); return; }
        localStorage.removeItem("usuarioLogado");

        window.location.href = "index.html";
      }

      /* =========================================================
   INICIALIZAÇÃO
   ========================================================= */

      carregarUsuario();

      carregarPedidos();
    