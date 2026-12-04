using System.Security.Claims;
using EliteSports.Modelos;
using EliteSports.Negocio;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace EliteSports.Web.Controllers;

[ApiController]
public class LojaApiController(ProdutoServico produtos,LojaServico loja) : ControllerBase
{
    [HttpGet("/api/produtos")]
    public async Task<IActionResult> Produtos([FromQuery] int? idCategoria=null) => Ok(await produtos.ConsultarAsync(idCategoria));
    private int Id => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private async Task Entrar(UsuarioLoja u)
    {
        var claims=new[]{new Claim(ClaimTypes.NameIdentifier,u.IdUsuario.ToString()),new Claim(ClaimTypes.Name,u.Nome)};
        await HttpContext.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme,new ClaimsPrincipal(new ClaimsIdentity(claims,CookieAuthenticationDefaults.AuthenticationScheme)));
    }
    private async Task<IActionResult> Executar(Func<Task<IActionResult>> acao)
    {
        try { return await acao(); }
        catch(LojaException e) { return StatusCode(e.Status,new { mensagem=e.Message }); }
    }
    [HttpPost("/api/usuarios")]
    public Task<IActionResult> Cadastro(CadastroLoja d) => Executar(async()=>{
        var u=await loja.CadastrarAsync(d); await Entrar(u);
        return StatusCode(201,new { mensagem="Usuário cadastrado com sucesso!", id_usuario=u.IdUsuario, usuario=u });
    });
    [HttpPost("/api/login")]
    public Task<IActionResult> Login(LoginLoja d) => Executar(async()=>{
        var u=await loja.LoginAsync(d); await Entrar(u);
        return Ok(new { mensagem="Login realizado com sucesso!",usuario=u });
    });
    [HttpPost("/api/logout")]
    public async Task<IActionResult> Logout()
    {
        // O cabeçalho personalizado impede envio por formulário de outra origem.
        if(Request.Headers["X-Elite-Logout"]!="1") return BadRequest(new { mensagem="Requisição inválida." });
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        return Ok(new { mensagem="Sessão encerrada." });
    }
    [Authorize,HttpGet("/api/usuarios/{id:int}")]
    public Task<IActionResult> Usuario(int id) => Executar(async()=>{
        if(id!=Id) return Forbid(); return Ok(await loja.UsuarioAsync(Id));
    });
    [Authorize,HttpPut("/api/usuarios/{id:int}")]
    public Task<IActionResult> Editar(int id,EdicaoLoja d) => Executar(async()=>{
        if(id!=Id) return Forbid(); await loja.EditarAsync(Id,d); return Ok(new { mensagem="Dados atualizados com sucesso!" });
    });
    [Authorize,HttpPost("/api/pedidos")]
    public Task<IActionResult> Comprar(CompraLoja d) => Executar(async()=>{
        var p=await loja.ComprarAsync(Id,d); return StatusCode(201,new { mensagem="Pedido realizado com sucesso!",id_pedido=p.IdPedido,valor_total=p.ValorTotal });
    });
    [Authorize,HttpGet("/api/pedidos/usuario/{id:int}")]
    public Task<IActionResult> Pedidos(int id) => Executar(async()=>{
        if(id!=Id) return Forbid(); return Ok(await loja.PedidosAsync(Id));
    });
}
