
      /* =========================================================
   ELITE SPORTS - LOGIN / CADASTRO
   ========================================================= */

      /* =========================
   MENSAGENS
   ========================= */

      function mostrarMensagem(texto, cor) {
        const mensagem = document.getElementById("mensagemLogin");

        if (!mensagem) return;

        mensagem.innerText = texto;
        mensagem.style.color = cor;
        mensagem.style.textAlign = "center";
        mensagem.style.marginTop = "15px";
      }

      /* =========================
   TROCAR ENTRE LOGIN/CADASTRO
   ========================= */

      function mostrarLogin() {
        document.getElementById("boxLogin").style.display = "block";
        document.getElementById("boxCadastro").style.display = "none";
        document.getElementById("boxRedefinirSenha").style.display = "none";

        document.getElementById("btnLogin").classList.add("aba-ativa");
        document.getElementById("btnCadastro").classList.remove("aba-ativa");

        mostrarMensagem("", "");
      }

      function mostrarCadastro() {
        document.getElementById("boxLogin").style.display = "none";
        document.getElementById("boxCadastro").style.display = "block";
        document.getElementById("boxRedefinirSenha").style.display = "none";

        document.getElementById("btnCadastro").classList.add("aba-ativa");
        document.getElementById("btnLogin").classList.remove("aba-ativa");

        mostrarMensagem("", "");
      }

      /* =========================
   VALIDAÇÃO DE E-MAIL
   ========================= */

      function validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
      }

      /* =========================
   VALIDAÇÃO CPF
   ========================= */

      function validarCPF(cpf) {
        cpf = cpf.replace(/[^\d]+/g, "");

        if (cpf.length !== 11) {
          return false;
        }

        if (/^(\d)\1+$/.test(cpf)) {
          return false;
        }

        let soma = 0;

        for (let i = 0; i < 9; i++) {
          soma += parseInt(cpf.charAt(i)) * (10 - i);
        }

        let resto = (soma * 10) % 11;

        if (resto === 10) {
          resto = 0;
        }

        if (resto !== parseInt(cpf.charAt(9))) {
          return false;
        }

        soma = 0;

        for (let i = 0; i < 10; i++) {
          soma += parseInt(cpf.charAt(i)) * (11 - i);
        }

        resto = (soma * 10) % 11;

        if (resto === 10) {
          resto = 0;
        }

        if (resto !== parseInt(cpf.charAt(10))) {
          return false;
        }

        return true;
      }

      /* =========================
   FORMATAÇÃO CPF
   ========================= */

      function formatarCPF(campo) {
        let cpf = campo.value.replace(/\D/g, "");

        if (cpf.length > 11) {
          cpf = cpf.slice(0, 11);
        }

        cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");
        cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");
        cpf = cpf.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

        campo.value = cpf;
      }

      async function cadastrarUsuario() {
        const campos = [
          {
            id: "cadastroNome",
            nome: "Nome",
          },
          {
            id: "cadastroEmail",
            nome: "E-mail",
          },
          {
            id: "cadastroCPF",
            nome: "CPF",
          },
          {
            id: "cadastroSenha",
            nome: "Senha",
          },
          {
            id: "cadastroConfirmarSenha",
            nome: "Confirmar senha",
          },
        ];

        /* REMOVE MARCAÇÕES ANTIGAS */

        campos.forEach((item) => {
          const campo = document.getElementById(item.id);

          const container = campo.closest(".campo-input");

          const label = container.previousElementSibling;

          label.innerHTML = item.nome;

          container.classList.remove("campo-obrigatorio");
        });

        /* VERIFICA CAMPOS VAZIOS */

        let temCampoVazio = false;

        campos.forEach((item) => {
          const campo = document.getElementById(item.id);

          if (campo.value.trim() === "") {
            const container = campo.closest(".campo-input");

            container.classList.add("campo-obrigatorio");

            temCampoVazio = true;
          }
        });

        if (temCampoVazio) {
          mostrarMensagem("Preencha todos os campos.", "#ff4d5a");

          return;
        }

        /* PEGA OS VALORES */

        const nome = document.getElementById("cadastroNome").value.trim();

        const email = document
          .getElementById("cadastroEmail")
          .value.trim()
          .toLowerCase();

        const cpf = document.getElementById("cadastroCPF").value.trim();

        const senha = document.getElementById("cadastroSenha").value;

        const confirmarSenha = document.getElementById(
          "cadastroConfirmarSenha",
        ).value;

        /* NOME */

        if (nome.length < 3) {
          mostrarMensagem(
            "O nome precisa ter pelo menos 3 caracteres.",
            "#ff4d5a",
          );

          return;
        }

        /* EMAIL */

        if (!validarEmail(email)) {
          mostrarMensagem("Digite um e-mail válido.", "#ff4d5a");

          return;
        }

        /* CPF */

        if (!validarCPF(cpf)) {
          mostrarMensagem("CPF inválido.", "#ff4d5a");

          return;
        }

        /* SENHA */

        if (senha.length < 6) {
          mostrarMensagem(
            "A senha precisa ter pelo menos 6 caracteres.",
            "#ff4d5a",
          );

          return;
        }

        /* CONFIRMAÇÃO DA SENHA */

        if (senha !== confirmarSenha) {
          mostrarMensagem("As senhas não conferem.", "#ff4d5a");

          return;
        }

        /* REMOVE PONTOS E TRAÇO DO CPF */

        const cpfNumeros = cpf.replace(/\D/g, "");

        /* ENVIA O CADASTRO PARA A API */

        try {
          const resposta = await fetch(
            "/api/usuarios",
            {
              method: "POST",

              headers: {
                "Content-Type": "application/json",
              },

              body: JSON.stringify({
                nome: nome,
                email: email,
                cpf: cpfNumeros,
                telefone: "",
                senha: senha,
              }),
            },
          );

          const dados = await resposta.json();

          /* ERRO RETORNADO PELA API */

          if (!resposta.ok) {
            mostrarMensagem(
              dados.mensagem || "Não foi possível realizar o cadastro.",
              "#ff4d5a",
            );

            return;
          }

          /* CADASTRO REALIZADO */

          mostrarMensagem("Cadastro realizado com sucesso!", "#4ade80");

          /*
            Sessão autenticada por cookie; dados de interface no navegador.
            Antes da migração:
            mantém somente os dados da sessão no navegador.

            O usuário em si já está salvo no SQL Server.
            Depois vamos substituir isso por login/token.
        */

          const usuarioLogado = {
            id_usuario: dados.id_usuario,
            nome: nome,
            email: email,
            cpf: cpfNumeros,
            telefone: "",
          };

          localStorage.setItem("usuarioLogado", JSON.stringify(usuarioLogado));

          /* REDIRECIONA */

          setTimeout(() => {
            const voltarDepoisLogin = localStorage.getItem("voltarDepoisLogin");

            if (voltarDepoisLogin) {
              localStorage.removeItem("voltarDepoisLogin");

              window.location.href = voltarDepoisLogin;
            } else {
              window.location.href = "index.html";
            }
          }, 800);
        } catch (erro) {
          console.error("Erro ao cadastrar:", erro);

          mostrarMensagem(
            "Não foi possível conectar com o servidor.",
            "#ff4d5a",
          );
        }
      }

      /* =========================================================
   LOGIN
   ========================================================= */

      async function fazerLogin() {
        const email = document
          .getElementById("loginEmail")
          .value.trim()
          .toLowerCase();

        const senha = document.getElementById("loginSenha").value;

        if (email === "" || senha === "") {
          mostrarMensagem("Digite e-mail e senha.", "#ff5c5c");

          return;
        }

        try {
          const resposta = await fetch(
            "/api/login",
            {
              method: "POST",

              headers: {
                "Content-Type": "application/json",
              },

              body: JSON.stringify({
                email: email,
                senha: senha,
              }),
            },
          );

          const dados = await resposta.json();

          if (!resposta.ok) {
            mostrarMensagem(
              dados.mensagem || "E-mail ou senha incorretos.",
              "#ff5c5c",
            );

            return;
          }

          const usuarioLogado = {
            id_usuario: dados.usuario.id_usuario,
            nome: dados.usuario.nome,
            email: dados.usuario.email,
            cpf: dados.usuario.cpf || "",
            telefone: dados.usuario.telefone || "",
          };

          localStorage.setItem("usuarioLogado", JSON.stringify(usuarioLogado));

          atualizarNomeUsuarioHeader();

          mostrarMensagem("Login realizado com sucesso!", "#4ade80");

          setTimeout(() => {
            const voltarDepoisLogin = localStorage.getItem("voltarDepoisLogin");

            if (voltarDepoisLogin) {
              localStorage.removeItem("voltarDepoisLogin");

              window.location.href = voltarDepoisLogin;
            } else {
              window.location.href = "index.html";
            }
          }, 800);
        } catch (erro) {
          console.error("Erro ao realizar login:", erro);

          mostrarMensagem(
            "Não foi possível conectar com o servidor.",
            "#ff5c5c",
          );
        }
      }

      /* =========================================================
   MOSTRAR / OCULTAR SENHA
   ========================================================= */

      function mostrarOcultarSenha(idCampo, icone) {
        const campo = document.getElementById(idCampo);

        if (!campo) return;

        if (campo.type === "password") {
          campo.type = "text";

          icone.classList.remove("ri-eye-line");

          icone.classList.add("ri-eye-off-line");
        } else {
          campo.type = "password";

          icone.classList.remove("ri-eye-off-line");

          icone.classList.add("ri-eye-line");
        }
      }

      // ==========================================
      // RECUPERACAO DE SENHA - ELITE SPORTS
      // ==========================================

      const API_RECUPERACAO = "";

      let recuperacaoEmAndamento = false;

      function avisoRecuperacao(elemento, texto, sucesso = false) {
        elemento.style.color = sucesso ? "#4ade80" : "#ff5c5c";
        elemento.innerText = texto;
      }

      // ABRIR TELA
      function mostrarRedefinirSenha() {
        document.getElementById("boxLogin").style.display = "none";
        document.getElementById("boxCadastro").style.display = "none";
        document.getElementById("boxRedefinirSenha").style.display = "block";

        document.getElementById("emailStep").style.display = "block";
        document.getElementById("senhaStep").style.display = "none";

        document.getElementById("emailRedefinir").value = "";
        document.getElementById("codigoRedefinir").value = "";
        document.getElementById("novaSenha").value = "";
        document.getElementById("confirmarNovaSenha").value = "";

        document.getElementById("mensagemRedefinir").innerText = "";
        document.getElementById("mensagemNovaSenha").innerText = "";

        window.usuarioRedefinir = null;
      }

      // ENVIAR CODIGO POR E-MAIL
      async function verificarEmailRedefinir() {
        if (recuperacaoEmAndamento) return;

        const email = document
          .getElementById("emailRedefinir")
          .value.trim()
          .toLowerCase();

        const mensagem = document.getElementById("mensagemRedefinir");

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          avisoRecuperacao(mensagem, "Digite um e-mail válido.");
          return;
        }

        recuperacaoEmAndamento = true;
        avisoRecuperacao(mensagem, "Solicitando código...", true);

        try {
          const resposta = await fetch(
            `${API_RECUPERACAO}/api/recuperacao/solicitar`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ email }),
            },
          );

          const dados = await resposta.json();

          if (!resposta.ok) {
            avisoRecuperacao(
              mensagem,
              dados.mensagem || "Não foi possível solicitar o código.",
            );
            return;
          }

          window.usuarioRedefinir = { email };

          document.getElementById("emailStep").style.display = "none";
          document.getElementById("senhaStep").style.display = "block";

          avisoRecuperacao(
            document.getElementById("mensagemNovaSenha"),
            "Se o e-mail estiver cadastrado, você receberá um código válido por 10 minutos.",
            true,
          );
        } catch (erro) {
          console.error("Erro ao solicitar código:", erro);

          avisoRecuperacao(mensagem, "Não foi possível comunicar com a API.");
        } finally {
          recuperacaoEmAndamento = false;
        }
      }

      // VALIDAR CODIGO E TROCAR SENHA
      async function atualizarSenha() {
        if (recuperacaoEmAndamento) return;

        const codigo = document.getElementById("codigoRedefinir").value.trim();

        const nova = document.getElementById("novaSenha").value;
        const repetir = document.getElementById("confirmarNovaSenha").value;

        const mensagem = document.getElementById("mensagemNovaSenha");

        if (!window.usuarioRedefinir?.email) {
          avisoRecuperacao(mensagem, "Solicite um código primeiro.");
          return;
        }

        if (!/^\d{6}$/.test(codigo)) {
          avisoRecuperacao(mensagem, "Digite o código de 6 números.");
          return;
        }

        if (nova.length < 8 || new TextEncoder().encode(nova).length > 72) {
          avisoRecuperacao(
            mensagem,
            "A senha precisa ter pelo menos 8 caracteres e no máximo 72 bytes.",
          );
          return;
        }

        if (nova !== repetir) {
          avisoRecuperacao(mensagem, "As senhas não conferem.");
          return;
        }

        recuperacaoEmAndamento = true;

        avisoRecuperacao(mensagem, "Atualizando senha...", true);

        try {
          const resposta = await fetch(
            `${API_RECUPERACAO}/api/recuperacao/confirmar`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                email: window.usuarioRedefinir.email,
                codigo,
                novaSenha: nova,
              }),
            },
          );

          const dados = await resposta.json();

          if (!resposta.ok) {
            avisoRecuperacao(
              mensagem,
              dados.mensagem || "Código inválido ou expirado.",
            );
            return;
          }

          avisoRecuperacao(
            mensagem,
            "Senha redefinida com sucesso! Volte ao login.",
            true,
          );

          document.getElementById("codigoRedefinir").value = "";
          document.getElementById("novaSenha").value = "";
          document.getElementById("confirmarNovaSenha").value = "";

          window.usuarioRedefinir = null;

          setTimeout(() => {
            voltarLogin();
          }, 1500);
        } catch (erro) {
          console.error("Erro ao redefinir senha:", erro);

          avisoRecuperacao(mensagem, "Não foi possível comunicar com a API.");
        } finally {
          recuperacaoEmAndamento = false;
        }
      }

      function voltarLogin() {
        document.getElementById("boxRedefinirSenha").style.display = "none";

        document.getElementById("boxCadastro").style.display = "none";

        document.getElementById("boxLogin").style.display = "block";

        document.getElementById("btnLogin").classList.add("aba-ativa");

        document.getElementById("btnCadastro").classList.remove("aba-ativa");
      }

      /* =========================================================
   CARRINHO
   ========================================================= */

      function atualizarContador() {
        let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];

        let total = 0;

        carrinho.forEach((produto) => {
          total += produto.qtd || 1;
        });

        const contador = document.getElementById("contador");

        if (!contador) return;

        contador.innerText = total > 9 ? "9+" : total;
      }

      /* =========================================================
   HEADER / USUÁRIO
   ========================================================= */

      function atualizarNomeUsuarioHeader() {
        const usuario =
          JSON.parse(localStorage.getItem("usuarioLogado")) || null;

        const nomeEl = document.getElementById("nomeUsuario");

        const seta = document.getElementById("setaDropdown");

        if (!nomeEl) return;

        if (usuario) {
          nomeEl.innerText = usuario.nome || "Minha Conta";

          if (seta) {
            seta.style.display = "inline";
          }
        } else {
          nomeEl.innerText = "Login";

          if (seta) {
            seta.style.display = "none";
          }
        }
      }

      function handleUsuarioClick() {
        const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));

        if (!usuario) {
          window.location.href = "Entrar.html";

          return;
        }

        toggleDropdown();
      }

      function toggleDropdown() {
        const menu = document.getElementById("dropdownMenu");

        const seta = document.getElementById("setaDropdown");

        if (!menu) return;

        menu.classList.toggle("show");

        if (seta) {
          seta.classList.toggle("girar", menu.classList.contains("show"));
        }
      }

      /* =========================================================
   MINHA CONTA / MEUS PEDIDOS
   ========================================================= */

      function mostrarMinhaConta() {
        const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));

        if (!usuario) {
          window.location.href = "Entrar.html";

          return;
        }

        window.location.href = "minha-conta.html";
      }

      function mostrarMeusPedidos() {
        const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));

        if (!usuario) {
          window.location.href = "Entrar.html";

          return;
        }

        window.location.href = "meus-pedidos.html";
      }

      /* =========================================================
   SAIR
   ========================================================= */

      async function sair() {
        try {
            const r = await fetch("/api/logout", {method:"POST",headers:{"X-Elite-Logout":"1"}});
            if (!r.ok) throw new Error("logout");
        } catch (_) { alert("Não foi possível encerrar a sessão. Tente novamente."); return; }
        localStorage.removeItem("usuarioLogado");

        atualizarNomeUsuarioHeader();

        const menu = document.getElementById("dropdownMenu");

        if (menu) {
          menu.classList.remove("show");
        }

        window.location.href = "index.html";
      }

      /* =========================================================
   FECHAR DROPDOWN AO CLICAR FORA
   ========================================================= */

      document.addEventListener("click", function (event) {
        const areaUsuario = document.getElementById("usuarioLogadoNome");

        const menu = document.getElementById("dropdownMenu");

        const seta = document.getElementById("setaDropdown");

        if (!areaUsuario || !menu) {
          return;
        }

        if (
          !areaUsuario.contains(event.target) &&
          !menu.contains(event.target)
        ) {
          menu.classList.remove("show");

          if (seta) {
            seta.classList.remove("girar");
          }
        }
      });

      /* =========================================================
   INICIALIZAÇÃO
   ========================================================= */

      document.addEventListener("DOMContentLoaded", function () {
        atualizarNomeUsuarioHeader();
        atualizarContador();
      });
    