

/* =========================
   PRODUTO
========================= */
function abrirProduto(id, cor = "azul") {
    window.location.href =
        "produto.html?id=" + id + "&cor=" + cor;
}


/* =========================
   CARRINHO
========================= */
function atualizarContador() {

    let carrinho =
        JSON.parse(localStorage.getItem("carrinho")) || [];

    let total = 0;

    carrinho.forEach(produto => {
        total += produto.qtd || 1;
    });

    const contador =
        document.getElementById("contador");

    if (!contador) {
        return;
    }

    contador.innerText =
        total > 9 ? "9+" : total;
}


/* =========================
   USUÁRIO
========================= */
function atualizarNomeUsuarioHeader() {

    const usuario =
        JSON.parse(
            localStorage.getItem("usuarioLogado")
        );

    const nomeEl =
        document.getElementById("nomeUsuario");

    const seta =
        document.getElementById("setaDropdown");

    if (usuario) {

        nomeEl.innerText =
            usuario.nome || "Usuário";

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
        );

    if (!usuario) {

        window.location.href =
            "Entrar.html";

        return;
    }

    const menu =
        document.getElementById("dropdownMenu");

    const seta =
        document.getElementById("setaDropdown");

    menu.classList.toggle("show");

    seta.classList.toggle("girar");
}


async function sair() {
        try {
            const r = await fetch("/api/logout", {method:"POST",headers:{"X-Elite-Logout":"1"}});
            if (!r.ok) throw new Error("logout");
        } catch (_) { alert("Não foi possível encerrar a sessão. Tente novamente."); return; }

    localStorage.removeItem(
        "usuarioLogado"
    );

    atualizarNomeUsuarioHeader();

    const menu =
        document.getElementById("dropdownMenu");

    if (menu) {
        menu.classList.remove("show");
    }
}


/* =========================
   FECHAR DROPDOWN
========================= */
document.addEventListener(
    "click",
    function(event) {

        const usuarioArea =
            document.getElementById(
                "usuarioLogadoNome"
            );

        const menu =
            document.getElementById(
                "dropdownMenu"
            );

        const seta =
            document.getElementById(
                "setaDropdown"
            );

        if (
            usuarioArea &&
            !usuarioArea.contains(event.target) &&
            menu &&
            !menu.contains(event.target)
        ) {

            menu.classList.remove("show");

            if (seta) {
                seta.classList.remove("girar");
            }
        }
    }
);


/* =========================
   CARROSSEL
========================= */
let slideAtual = 0;

const slidesBanner =
    document.querySelectorAll(
        ".slide-banner"
    );

const indicadores =
    document.querySelectorAll(
        ".indicador"
    );


function mostrarSlide(index) {

    slidesBanner.forEach(
        slide => {
            slide.classList.remove("ativo");
        }
    );

    indicadores.forEach(
        indicador => {
            indicador.classList.remove("ativo");
        }
    );

    slidesBanner[index]
        .classList.add("ativo");

    if (indicadores[index]) {
        indicadores[index]
            .classList.add("ativo");
    }

    slideAtual = index;
}


function avancarSlide() {

    let proximo =
        slideAtual + 1;

    if (
        proximo >=
        slidesBanner.length
    ) {
        proximo = 0;
    }

    mostrarSlide(proximo);
}


function voltarSlide() {

    let anterior =
        slideAtual - 1;

    if (anterior < 0) {
        anterior =
            slidesBanner.length - 1;
    }

    mostrarSlide(anterior);
}


function irParaSlide(index) {
    mostrarSlide(index);
}


setInterval(
    avancarSlide,
    100000
);


/* =========================
   BUSCA
========================= */
function buscarProdutos() {

    const busca =
        document
            .getElementById("campoBusca")
            .value
            .trim()
            .toLowerCase();

    const produtos =
        document.querySelectorAll(
            ".produto-pesquisa"
        );

    produtos.forEach(produto => {

        const nome =
            produto.dataset.nome
                .toLowerCase();

        if (
            nome.includes(busca)
        ) {

            produto.style.display =
                "flex";

        } else {

            produto.style.display =
                "none";
        }
    });
}

/* =========================
   PREÇOS DA HOME - SQL SERVER
========================= */

async function carregarPrecosDestaques() {

    try {

        const resposta = await fetch(
            "/api/produtos"
        );

        const produtosBanco =
            await resposta.json();


        if (!resposta.ok) {

            console.error(
                "Erro ao carregar produtos:",
                produtosBanco
            );

            return;
        }


        const destaques = [

            {
                nome: "Camiseta Dry Fit",
                indice: 0
            },

            {
                nome: "Short Esportivo",
                indice: 1
            },

            {
                nome: "Camiseta Treino",
                indice: 2
            },

            {
                nome: "Regata Fitness",
                indice: 3
            }

        ];


        const cards =
            document.querySelectorAll(
                ".card-destaque"
            );


        destaques.forEach(destaque => {

            const produto =
                produtosBanco.find(
                    item =>
                        item.nome
                            .toLowerCase()
                            .trim() ===
                        destaque.nome
                            .toLowerCase()
                            .trim()
                );


            if (!produto) {

                console.warn(
                    "Produto não encontrado:",
                    destaque.nome
                );

                return;
            }


            const card =
                cards[destaque.indice];


            if (!card) {
                return;
            }


            const preco =
                card.querySelector(
                    ".preco-card"
                );


            if (preco) {

                preco.innerText =
                    Number(
                        produto.preco
                    ).toLocaleString(
                        "pt-BR",
                        {
                            style: "currency",
                            currency: "BRL"
                        }
                    );

            }

        });


    } catch (erro) {

        console.error(
            "Erro ao carregar preços da Home:",
            erro
        );

    }

}

/* =========================
   INICIALIZAÇÃO
========================= */
window.addEventListener(
    "load",
    function() {

        atualizarNomeUsuarioHeader();

        atualizarContador();

        mostrarSlide(0);

        carregarPrecosDestaques();

    }
);

