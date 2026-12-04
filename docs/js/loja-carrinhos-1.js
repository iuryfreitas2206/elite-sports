

let carrinho =
    JSON.parse(localStorage.getItem("carrinho")) || [];

const lista =
    document.getElementById("lista");

const totalEl =
    document.getElementById("total");

const contadorEl =
    document.getElementById("contador");

const carrinhoVazio =
    document.getElementById("carrinhoVazio");

const acoesCarrinho =
    document.getElementById("acoesCarrinho");

const resumoQuantidade =
    document.getElementById("resumoQuantidade");

const resumoProdutos =
    document.getElementById("resumoProdutos");

const resumoFrete =
    document.getElementById("resumoFrete");

const btnFinalizarResumo =
    document.getElementById("btnFinalizarResumo");


/* ==============================
   PREÇO
   ============================== */

function parsePreco(preco) {

    if (typeof preco === "number") {
        return preco;
    }

    return Number(
        String(preco)
            .replace("R$", "")
            .replace(/\./g, "")
            .replace(/\s/g, "")
            .replace(",", ".")
    );
}


function formatarPreco(valor) {

    return valor.toLocaleString(
        "pt-BR",
        {
            style: "currency",
            currency: "BRL"
        }
    );
}


/* ==============================
   ATUALIZA CARRINHO
   ============================== */

function atualizarCarrinho() {

    lista.innerHTML = "";

    let subtotal = 0;
    let totalItens = 0;


    /* CARRINHO VAZIO */

    if (carrinho.length === 0) {

        carrinhoVazio.style.display = "flex";
        lista.style.display = "none";
        acoesCarrinho.style.display = "none";

        subtotal = 0;
        totalItens = 0;

        resumoQuantidade.innerText =
            "Produtos (0)";

        resumoProdutos.innerText =
            "R$ 0,00";

        resumoFrete.innerText =
            "R$ 0,00";

        totalEl.innerText =
            "R$ 0,00";

        contadorEl.innerText = "0";

        btnFinalizarResumo.disabled = true;

        localStorage.setItem(
            "carrinho",
            JSON.stringify(carrinho)
        );

        return;
    }


    /* CARRINHO COM PRODUTOS */

    carrinhoVazio.style.display = "none";
    lista.style.display = "block";
    acoesCarrinho.style.display = "flex";

    btnFinalizarResumo.disabled = false;


    carrinho.forEach((produto, index) => {

        const qtd =
            produto.qtd || 1;

        const preco =
            parsePreco(produto.preco);

        const subtotalItem =
            preco * qtd;

        subtotal += subtotalItem;
        totalItens += qtd;


        const cor =
            produto.cor
                ? produto.cor
                : "";

        const tamanho =
            produto.tamanho
                ? produto.tamanho
                : "";


        lista.innerHTML += `

            <article class="item-carrinho">

                <div class="item-imagem">
                    <img
                        src="${produto.imagem}"
                        alt="${produto.nome}">
                </div>


                <div class="item-info">

                    <h3>
                        ${produto.nome}
                    </h3>

                    <div class="item-detalhes">

                        ${cor
                            ? `<span>Cor: ${cor}</span>`
                            : ""
                        }

                        ${tamanho
                            ? `<span>Tamanho: ${tamanho}</span>`
                            : ""
                        }

                    </div>

                    <strong class="item-preco">
                        ${formatarPreco(preco)}
                    </strong>

                </div>


                <div class="item-quantidade">

                    <span>Quantidade</span>

                    <div class="item-acoes">

                        <button
                            class="btn-qtd"
                            onclick="diminuir(${index})">
                            −
                        </button>

                        <strong class="qtd">
                            ${qtd}
                        </strong>

                        <button
                            class="btn-qtd"
                            onclick="aumentar(${index})">
                            +
                        </button>

                    </div>

                </div>


                <div class="item-subtotal">

                    <span>Subtotal</span>

                    <strong>
                        ${formatarPreco(subtotalItem)}
                    </strong>

                    <button
                        class="btn-remover"
                        onclick="remover(${index})">

                        <i class="ri-delete-bin-line"></i>
                        Remover

                    </button>

                </div>

            </article>

        `;
    });


    /* RESUMO */

    resumoQuantidade.innerText =
        `Produtos (${totalItens})`;

    resumoProdutos.innerText =
        formatarPreco(subtotal);


    /*
       Por enquanto o frete continua R$ 0,00.
       Depois podemos integrar cálculo real.
    */

    const frete = 0;

    resumoFrete.innerText =
        formatarPreco(frete);

    totalEl.innerText =
        formatarPreco(subtotal + frete);


    contadorEl.innerText =
        totalItens > 9
            ? "9+"
            : totalItens;


    localStorage.setItem(
        "carrinho",
        JSON.stringify(carrinho)
    );
}


/* ==============================
   QUANTIDADE
   ============================== */
async function aumentar(index) {

    const item =
        carrinho[index];

    try {

        const resposta = await fetch(
            "/api/produtos"
        );

        const produtos =
            await resposta.json();


        if (resposta.status === 401) {


          localStorage.removeItem("usuarioLogado");


          window.location.href = "Entrar.html";


          return;


        }


        if (!resposta.ok) {

            alert(
                "Não foi possível consultar o estoque."
            );

            return;
        }


        // ==========================================
        // LOCALIZA O PRODUTO NO SQL SERVER
        // ==========================================

        const produtoBanco =
            produtos.find(
                produto =>
                    produto.nome
                        .toLowerCase()
                        .trim() ===
                    item.nome
                        .toLowerCase()
                        .trim()
            );


        if (!produtoBanco) {

            alert(
                "Produto não encontrado no estoque."
            );

            return;
        }


        // ==========================================
        // PREPARA COR E TAMANHO
        // ==========================================

        const corCarrinho =
            item.cor || "Única";


        const tamanhoCarrinho =
            item.tamanho === "Único"
                ? null
                : item.tamanho;


        // ==========================================
        // LOCALIZA A VARIAÇÃO
        // ==========================================

        const variacao =
            produtoBanco.variacoes.find(
                variacao => {

                    const mesmaCor =
                        String(
                            variacao.cor
                        ).toLowerCase() ===
                        String(
                            corCarrinho
                        ).toLowerCase();


                    const mesmoTamanho =
                        tamanhoCarrinho === null

                            ? variacao.tamanho === null

                            : String(
                                variacao.tamanho
                            ).toLowerCase() ===
                              String(
                                  tamanhoCarrinho
                              ).toLowerCase();


                    return (
                        mesmaCor &&
                        mesmoTamanho
                    );

                }
            );


        if (!variacao) {

            alert(
                "Variação não encontrada no estoque."
            );

            return;
        }


        // ==========================================
        // COMPARA QUANTIDADE COM ESTOQUE
        // ==========================================

        const estoqueDisponivel =
            Number(
                variacao.estoque
            );


        const quantidadeAtual =
            Number(
                item.qtd || 1
            );


        if (
            quantidadeAtual + 1 >
            estoqueDisponivel
        ) {

            alert(
                `Limite de estoque atingido. Disponível: ${estoqueDisponivel} unidade(s).`
            );

            return;
        }


        // ==========================================
        // AUMENTA
        // ==========================================

        carrinho[index].qtd =
            quantidadeAtual + 1;


        atualizarCarrinho();


    } catch (erro) {

        console.error(
            "Erro ao consultar estoque:",
            erro
        );


        alert(
            "Não foi possível conectar com o servidor."
        );

    }

}



function diminuir(index) {

    if ((carrinho[index].qtd || 1) > 1) {

        carrinho[index].qtd--;

    }

    atualizarCarrinho();
}


/* ==============================
   REMOVER
   ============================== */

function remover(index) {

    carrinho.splice(index, 1);

    atualizarCarrinho();
}


/* ==============================
   LIMPAR
   ============================== */

function limparCarrinho() {

    carrinho = [];

    localStorage.setItem(
        "carrinho",
        JSON.stringify(carrinho)
    );

    atualizarCarrinho();
}


// Novo fluxo: o botao do carrinho exibe confirmacao antes de enviar a API.
let pedidoSiteEmEnvio = false;
function finalizarCompra() {
    if (!carrinho || carrinho.length === 0 || pedidoSiteEmEnvio) return;

    let usuario = null;
    try { usuario = JSON.parse(localStorage.getItem('usuarioLogado')); } catch (_) {}
    if (!usuario || !usuario.id_usuario) {
        alert('VocÃª precisa fazer login para finalizar o pedido!');
        localStorage.setItem('voltarDepoisLogin', 'carrinhos.html');
        window.location.href = 'Entrar.html';
        return;
    }

    const quantidade = carrinho.reduce((soma, item) => soma + Number(item.qtd || 1), 0);
    const subtotal = carrinho.reduce((soma, item) =>
        soma + parsePreco(item.preco) * Number(item.qtd || 1), 0);
    document.getElementById('eliteModalQuantidade').textContent =
        `Quantidade de produtos: ${quantidade}`;
    document.getElementById('eliteModalSubtotal').textContent =
        `Subtotal: ${formatarPreco(subtotal)}`;
    document.getElementById('eliteModalConfirmarPedido').showModal();
}

async function confirmarCompraSite() {
    if (pedidoSiteEmEnvio) return;
    pedidoSiteEmEnvio = true;
    const botao = document.getElementById('eliteBotaoEnviarPedido');
    botao.disabled = true;
    botao.textContent = 'Finalizando...';
    try {
        // Usa a funcao original, preservando autenticacao, payload e endpoint.
        await registrarPedidoConfirmado();
    } finally {
        pedidoSiteEmEnvio = false;
        botao.disabled = false;
        botao.textContent = 'Finalizar compra';
    }
}
let pedidoEmEnvio = false;
async function registrarPedidoConfirmado() {
    if (pedidoEmEnvio) return;
    pedidoEmEnvio = true;
    try {

    // ==========================================
    // VERIFICA SE EXISTEM PRODUTOS
    // ==========================================

    if (carrinho.length === 0) {
        return;
    }


    // ==========================================
    // VERIFICA USUÁRIO LOGADO
    // ==========================================

    const usuario =
        JSON.parse(
            localStorage.getItem("usuarioLogado")
        );


    if (!usuario || !usuario.id_usuario) {

        alert(
            "Você precisa fazer login para finalizar o pedido!"
        );


        localStorage.setItem(
            "voltarDepoisLogin",
            "carrinhos.html"
        );


        window.location.href =
            "Entrar.html";

        return;
    }


    // ==========================================
    // ENVIA PEDIDO PARA A API
    // ==========================================

    try {

        const resposta = await fetch(
            "/api/pedidos",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    id_usuario:
                        usuario.id_usuario,

                    itens:
                        carrinho

                })
            }
        );


        const dados =
            await resposta.json();


        // ==========================================
        // ERRO DA API
        // ==========================================

        if (resposta.status === 401) {

          localStorage.removeItem("usuarioLogado");

          window.location.href = "Entrar.html";

          return;

        }

        if (!resposta.ok) {

            alert(
                dados.mensagem ||
                "Não foi possível finalizar o pedido."
            );

            return;
        }


        // ==========================================
        // PEDIDO CRIADO
        // ==========================================


        // Limpa o carrinho SOMENTE depois
        // que o SQL Server confirmou o pedido

        carrinho = [];


        localStorage.setItem(
            "carrinho",
            JSON.stringify(carrinho)
        );


        atualizarCarrinho();


                // SÃ³ mostra sucesso após resposta positiva do SQL Server.
        const popupConfirmacao = document.getElementById('eliteModalConfirmarPedido');
        if (popupConfirmacao.open) popupConfirmacao.close();
        document.getElementById('eliteModalNumeroPedido').textContent =
            dados.id_pedido != null
                ? `Pedido nº ${dados.id_pedido} registrado com sucesso!`
                : 'Seu pedido foi registrado com sucesso!';
        document.getElementById('eliteModalSucessoPedido').showModal();


    } catch (erro) {

        console.error(
            "Erro ao finalizar pedido:",
            erro
        );


        alert(
            "Não foi possível conectar com o servidor."
        );

    }

    } finally { pedidoEmEnvio = false; }
}


/* ==============================
   CONTADOR
   ============================== */

function atualizarContador() {

    let carrinhoSalvo =
        JSON.parse(
            localStorage.getItem("carrinho")
        ) || [];


    let total = 0;


    carrinhoSalvo.forEach(
        produto => {

            total +=
                produto.qtd || 1;

        }
    );


    contadorEl.innerText =
        total > 9
            ? "9+"
            : total;
}


/* ==============================
   HEADER
   ============================== */

function atualizarNomeUsuarioHeader() {

    const usuario =
        JSON.parse(
            localStorage.getItem("usuarioLogado")
        ) || null;


    const nomeEl =
        document.getElementById(
            "nomeUsuario"
        );


    const seta =
        document.getElementById(
            "setaDropdown"
        );


    if (usuario) {

        nomeEl.innerText =
            usuario.nome;

        seta.style.display =
            "inline";

    } else {

        nomeEl.innerText =
            "Login";

        seta.style.display =
            "none";

    }
}


function handleUsuarioClick() {

    const usuario =
        JSON.parse(
            localStorage.getItem("usuarioLogado")
        ) || null;


    if (usuario) {

        document
            .getElementById("dropdownMenu")
            .classList
            .toggle("show");

    } else {

        window.location.href =
            "Entrar.html";

    }
}


document.addEventListener(
    "click",
    function(event) {

        const usuario =
            document.getElementById(
                "usuarioLogadoNome"
            );

        const menu =
            document.getElementById(
                "dropdownMenu"
            );


        if (
            usuario &&
            menu &&
            !usuario.contains(event.target) &&
            !menu.contains(event.target)
        ) {

            menu.classList.remove("show");

        }

    }
);


async function sair() {
        try {
            const r = await fetch("/api/logout", {method:"POST",headers:{"X-Elite-Logout":"1"}});
            if (!r.ok) throw new Error("logout");
        } catch (_) { alert("Não foi possível encerrar a sessão. Tente novamente."); return; }

    localStorage.removeItem(
        "usuarioLogado"
    );

    atualizarNomeUsuarioHeader();
}


/* ==============================
   INICIALIZA
   ============================== */

window.addEventListener(
    "DOMContentLoaded",
    function() {

        atualizarNomeUsuarioHeader();
        atualizarCarrinho();
        atualizarContador();

    }
);

