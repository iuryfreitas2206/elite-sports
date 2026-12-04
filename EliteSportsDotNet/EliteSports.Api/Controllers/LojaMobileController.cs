using System.Security.Claims;
using EliteSports.Modelos;
using EliteSports.Negocio;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.BearerToken;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
namespace EliteSports.Api.Controllers;

[ApiController]
public class LojaMobileController(LojaServico loja, IOptionsMonitor<BearerTokenOptions> options) : ControllerBase
{
    private int Id => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private async Task<IActionResult> Executar(Func<Task<IActionResult>> acao)
    {
        try { return await acao(); }
        catch (LojaException e) { return StatusCode(e.Status,new { mensagem=e.Message }); }
    }
    [HttpPost("/api/usuarios")]
    public Task<IActionResult> Cadastro(CadastroLoja d) => Executar(async () => {
        var u = await loja.CadastrarAsync(d);
        return StatusCode(201,new { mensagem="Usuario cadastrado com sucesso!",id_usuario=u.IdUsuario,usuario=u });
    });
    [HttpPost("/api/login")]
    public Task<IActionResult> Login(LoginLoja d) => Executar(async () => {
        var u = await loja.LoginAsync(d);
        var scheme = BearerTokenDefaults.AuthenticationScheme;
        var settings = options.Get(scheme);
        var expires = DateTimeOffset.UtcNow.Add(settings.BearerTokenExpiration);
        var identity = new ClaimsIdentity(new[] { new Claim(ClaimTypes.NameIdentifier,u.IdUsuario.ToString()),new Claim(ClaimTypes.Name,u.Nome) },scheme);
        // Token opaco protegido e autenticado pelo ASP.NET Core, com validade limitada.
        var ticket = new AuthenticationTicket(new ClaimsPrincipal(identity),new AuthenticationProperties { ExpiresUtc=expires,IssuedUtc=DateTimeOffset.UtcNow },scheme+":AccessToken");
        var token = settings.BearerTokenProtector.Protect(ticket);
        return Ok(new { mensagem="Login realizado com sucesso!",usuario=u,access_token=token,expires_at=expires });
    });
    [Authorize,HttpGet("/api/usuarios/{id:int}")]
    public Task<IActionResult> Usuario(int id) => Executar(async () => {
        if(id!=Id) return Forbid(); return Ok(await loja.UsuarioAsync(Id));
    });
    [Authorize,HttpPut("/api/usuarios/{id:int}")]
    public Task<IActionResult> Editar(int id,EdicaoLoja d) => Executar(async () => {
        if(id!=Id) return Forbid(); await loja.EditarAsync(Id,d); return Ok(new { mensagem="Dados atualizados com sucesso!" });
    });
    [Authorize,HttpPost("/api/pedidos")]
    public Task<IActionResult> Comprar(CompraLoja d) => Executar(async () => {
        var p=await loja.ComprarAsync(Id,d); return StatusCode(201,new { mensagem="Pedido realizado com sucesso!",id_pedido=p.IdPedido,valor_total=p.ValorTotal });
    });
    [Authorize,HttpGet("/api/pedidos/usuario/{id:int}")]
    public Task<IActionResult> Pedidos(int id) => Executar(async () => {
        if(id!=Id) return Forbid(); return Ok(await loja.PedidosAsync(Id));
    });
}
