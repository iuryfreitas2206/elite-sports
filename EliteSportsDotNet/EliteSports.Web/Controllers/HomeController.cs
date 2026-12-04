using System.Diagnostics;
using EliteSports.Negocio;
using Microsoft.AspNetCore.Mvc;
using EliteSports.Web.Models;

namespace EliteSports.Web.Controllers;

public class HomeController : Controller
{
    private readonly ProdutoServico _produtos;

    public HomeController(ProdutoServico produtos) => _produtos = produtos;

    [HttpGet("/")]
    [HttpGet("/index.html")]
    [HttpGet("/Home/Index")]
    public async Task<IActionResult> Index()
    {
        return View(await _produtos.ConsultarAsync());
    }

    [HttpGet("/camisetas.html")]
    public IActionResult Camisetas() => View("~/Views/Loja/Camisetas.cshtml");

    [HttpGet("/shorts.html")]
    public IActionResult Shorts() => View("~/Views/Loja/Shorts.cshtml");

    [HttpGet("/acessorios.html")]
    public IActionResult Acessorios() => View("~/Views/Loja/Acessorios.cshtml");

    [HttpGet("/produto.html")]
    public IActionResult Produto() => View("~/Views/Loja/Produto.cshtml");

    [HttpGet("/Entrar.html")]
    public IActionResult Entrar() => View("~/Views/Loja/Entrar.cshtml");

    [HttpGet("/carrinhos.html")]
    public IActionResult Carrinho() => View("~/Views/Loja/Carrinho.cshtml");

    [HttpGet("/minha-conta.html")]
    public IActionResult MinhaConta() => View("~/Views/Loja/MinhaConta.cshtml");

    [HttpGet("/meus-pedidos.html")]
    public IActionResult MeusPedidos() => View("~/Views/Loja/MeusPedidos.cshtml");

    public IActionResult Privacy()
    {
        return View();
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
