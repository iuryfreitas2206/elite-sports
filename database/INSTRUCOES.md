# Elite Sports

Projeto Integrado Multidisciplinar IV - UNIP.

Sistema de comercio eletronico de artigos esportivos.

## Tecnologias

- C# e .NET 10
- ASP.NET Core MVC e Razor
- ASP.NET Core Web API
- SQL Server Express
- Flutter e Dart
- HTML, CSS e JavaScript

## Arquitetura

- EliteSports.Modelos
- EliteSports.Repositorio
- EliteSports.Negocio
- EliteSports.Web
- EliteSports.Api

## Requisitos

- .NET SDK 10
- SQL Server Express 2025
- SQL Server Management Studio
- Flutter SDK
- Visual Studio ou Visual Studio Code

## Configuracao do banco

1. Criar um banco vazio chamado EliteSports.
2. Executar database/03_estrutura_sql_server.sql.
3. Executar database/04_dados_catalogo.sql.
4. Conferir a conexao nos arquivos appsettings.json
   dos projetos Web e Api.

## Executar o site

    cd EliteSportsDotNet
    dotnet build EliteSports.sln
    dotnet run --project EliteSports.Web

Endereco: http://localhost:5168

## Executar a API

Em outro terminal:

    cd EliteSportsDotNet
    dotnet run --project EliteSports.Api --launch-profile http

Endereco: http://localhost:5257/api/produtos

## Executar o Flutter

Em outro terminal, a partir da raiz do repositorio:

    cd elite_sports_app
    flutter pub get
    flutter run -d chrome --web-port=8080

## Funcionalidades

- Cadastro e autenticacao de usuarios
- Catalogo de produtos
- Controle de estoque
- Carrinho de compras
- Compras simuladas
- Historico de pedidos
- Gerenciamento da conta
- Integracao entre Web, API e Flutter

## Observacoes

O sistema foi validado em ambiente local.
A implantacao no Azure SQL apresentou o erro
ProvisioningDisabled, impossibilitando a publicacao
na configuracao gratuita selecionada.

O GitHub disponibiliza o codigo-fonte do projeto.
O GitHub Pages nao executa o backend C# ou o SQL Server.

A recuperacao de senha utiliza o Resend e depende
de credenciais locais e de um remetente autorizado.

Nenhuma credencial deve ser publicada no repositorio.
