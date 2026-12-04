using EliteSports.Negocio;
using Microsoft.AspNetCore.Mvc;
namespace EliteSports.Api.Controllers;
[ApiController]
[Route("api/produtos")]
public class ProdutosController(ProdutoServico produtos) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Consultar([FromQuery] int? idCategoria = null)
        => Ok(await produtos.ConsultarAsync(idCategoria));
}
