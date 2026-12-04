using EliteSports.Modelos;
using EliteSports.Negocio;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
namespace EliteSports.Web.Controllers;
[ApiController, EnableRateLimiting("Recuperacao")]
public class RecuperacaoController(RecuperacaoServico servico) : ControllerBase
{
    [HttpPost("/api/recuperacao/solicitar")]
    public async Task<IActionResult> Solicitar(SolicitarRecuperacao d)
    {
        try { await servico.SolicitarAsync(d); return Ok(new { mensagem=RecuperacaoServico.Mensagem }); }
        catch(LojaException e) { return StatusCode(e.Status,new { mensagem=e.Message }); }
    }
    [HttpPost("/api/recuperacao/confirmar")]
    public async Task<IActionResult> Confirmar(ConfirmarRecuperacao d)
    {
        try { await servico.ConfirmarAsync(d); return Ok(new { mensagem="Senha alterada com sucesso!" }); }
        catch(LojaException e) { return StatusCode(e.Status,new { mensagem=e.Message }); }
    }
}
