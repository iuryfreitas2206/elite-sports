
      // ==========================================
      // CONFIGURAÇÃO DA API
      // ==========================================

      const API_URL = "";

      // ==========================================
      // CARREGAR DADOS DO USUÁRIO
      // ==========================================

      async function carregarDadosUsuario() {
        const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));

        // Se não estiver logado
        if (!usuarioLogado || !usuarioLogado.id_usuario) {
          window.location.href = "Entrar.html";
          return;
        }

        try {
          const resposta = await fetch(
            `${API_URL}/api/usuarios/${usuarioLogado.id_usuario}`,
          );

          const dados = await resposta.json();

          if (resposta.status === 401) {

            localStorage.removeItem("usuarioLogado");

            window.location.href = "Entrar.html";

            return;

          }

          if (!resposta.ok) {
            alert(
              dados.mensagem ||
                "Não foi possível carregar os dados do usuário.",
            );

            return;
          }

          // ==========================================
          // PREENCHE A TELA COM DADOS DO SQL SERVER
          // ==========================================

          document.getElementById("nomeTopo").innerText =
            dados.nome || "Usuário";

          document.getElementById("perfilNome").value = dados.nome || "";

          document.getElementById("perfilEmail").value = dados.email || "";

          document.getElementById("perfilCPF").value = dados.cpf || "";

          document.getElementById("perfilTelefone").value =
            dados.telefone || "";

          // ==========================================
          // ATUALIZA A SESSÃO DO NAVEGADOR
          // ==========================================

          localStorage.setItem("usuarioLogado", JSON.stringify(dados));
        } catch (erro) {
          console.error("Erro ao carregar usuário:", erro);

          alert("Não foi possível conectar com o servidor.");
        }
      }

      // ==========================================
      // LIBERAR EDIÇÃO
      // ==========================================

      function editarDados() {
        document.getElementById("perfilNome").disabled = false;

        document.getElementById("perfilTelefone").disabled = false;

        // E-mail e CPF continuam bloqueados

        document.getElementById("perfilEmail").disabled = true;

        document.getElementById("perfilCPF").disabled = true;

        document.getElementById("btnSalvarDados").style.display = "block";
      }

      // ==========================================
      // SALVAR ALTERAÇÕES
      // ==========================================

      async function salvarDados() {
        const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));

        if (!usuarioLogado || !usuarioLogado.id_usuario) {
          window.location.href = "Entrar.html";
          return;
        }

        const nome = document.getElementById("perfilNome").value.trim();

        const telefone = document.getElementById("perfilTelefone").value.trim();

        // Nome obrigatório

        if (!nome) {
          alert("Informe seu nome.");
          return;
        }

        try {
          const resposta = await fetch(
            `${API_URL}/api/usuarios/${usuarioLogado.id_usuario}`,
            {
              method: "PUT",

              headers: {
                "Content-Type": "application/json",
              },

              body: JSON.stringify({
                nome: nome,
                telefone: telefone,
              }),
            },
          );

          const dados = await resposta.json();

          if (resposta.status === 401) {

            localStorage.removeItem("usuarioLogado");

            window.location.href = "Entrar.html";

            return;

          }

          if (!resposta.ok) {
            alert(dados.mensagem || "Não foi possível atualizar os dados.");

            return;
          }

          // ==========================================
          // ATUALIZA A SESSÃO LOCAL
          // ==========================================

          usuarioLogado.nome = nome;

          usuarioLogado.telefone = telefone;

          localStorage.setItem("usuarioLogado", JSON.stringify(usuarioLogado));

          alert("Dados atualizados com sucesso!");

          // Bloqueia novamente os campos

          document.getElementById("perfilNome").disabled = true;

          document.getElementById("perfilTelefone").disabled = true;

          document.getElementById("btnSalvarDados").style.display = "none";

          // Busca novamente do SQL Server
          await carregarDadosUsuario();
        } catch (erro) {
          console.error("Erro ao atualizar usuário:", erro);

          alert("Não foi possível conectar com o servidor.");
        }
      }

      // ==========================================
      // SAIR DA CONTA
      // ==========================================

      async function sairConta() {
        try {
            const r = await fetch("/api/logout", {method:"POST",headers:{"X-Elite-Logout":"1"}});
            if (!r.ok) throw new Error("logout");
        } catch (_) { alert("Não foi possível encerrar a sessão. Tente novamente."); return; }
        localStorage.removeItem("usuarioLogado");

        window.location.href = "index.html";
      }

      // ==========================================
      // INICIALIZAÇÃO
      // ==========================================

      carregarDadosUsuario();
    