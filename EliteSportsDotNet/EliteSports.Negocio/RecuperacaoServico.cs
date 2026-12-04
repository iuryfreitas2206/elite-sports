using System.Net.Mail;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using EliteSports.Modelos;
using EliteSports.Repositorio;
namespace EliteSports.Negocio;
public record RecuperacaoOpcoes(string? ApiKey,string? Remetente,string? Segredo);
public class RecuperacaoServico(LojaRepositorio usuarios, RecuperacaoRepositorio repositorio, HttpClient http, RecuperacaoOpcoes opcoes)
{
    public const string Mensagem = "Se o e-mail estiver cadastrado, você receberá um código de recuperação.";
    private string Email(string? valor)
    {
        var email=valor?.Trim().ToLowerInvariant()??"";
        if(email.Length>150 || !MailAddress.TryCreate(email,out var endereco) || endereco.Address!=email) throw new LojaException("Informe um e-mail válido.");
        return email;
    }
    private void VerificarConfiguracao()
    {
        if(string.IsNullOrWhiteSpace(opcoes.ApiKey) || string.IsNullOrWhiteSpace(opcoes.Remetente) || (opcoes.Segredo?.Length??0)<32) throw new LojaException("Recuperação indisponível: envio de e-mail não configurado.",503);
    }
    private string HashCodigo(int id,string codigo) => Convert.ToHexString(HMACSHA256.HashData(Encoding.UTF8.GetBytes(opcoes.Segredo!),Encoding.UTF8.GetBytes($"{id}:{codigo}")));
    public async Task SolicitarAsync(SolicitarRecuperacao d)
    {
        var email=Email(d.Email); VerificarConfiguracao();
        var u=await usuarios.BuscarEmailAsync(email); if(u is null) return;
        var codigo=RandomNumberGenerator.GetInt32(1000000).ToString("D6");
        var hash=HashCodigo(u.IdUsuario,codigo);
        if(!await repositorio.GravarAsync(u.IdUsuario,hash)) return;
        try {
            using var req=new HttpRequestMessage(HttpMethod.Post,"https://api.resend.com/emails");
            req.Headers.Authorization=new AuthenticationHeaderValue("Bearer",opcoes.ApiKey);
            req.Content=JsonContent.Create(new { from=opcoes.Remetente,to=new[]{u.Email},subject="Elite Sports - Recuperação de senha",text=$"Seu código de recuperação é: {codigo}\n\nEle expira em 10 minutos. Se não solicitou, ignore este e-mail." });
            using var resp=await http.SendAsync(req);
            if(!resp.IsSuccessStatusCode) {
                Console.Error.WriteLine($"Resend: falha de envio HTTP {(int)resp.StatusCode}.");
                await repositorio.CancelarAsync(u.IdUsuario,hash);
            }
        } catch(Exception e) when (e is HttpRequestException or TaskCanceledException) {
            Console.Error.WriteLine("Resend: falha de comunicação.");
            await repositorio.CancelarAsync(u.IdUsuario,hash);
        }
    }
    public async Task ConfirmarAsync(ConfirmarRecuperacao d)
    {
        var email=Email(d.Email); VerificarConfiguracao();
        var codigo=d.Codigo??""; var senha=d.NovaSenha??"";
        if(codigo.Length!=6 || !codigo.All(char.IsAsciiDigit) || senha.Length is <8 or >128) throw new LojaException("Confira o código e a senha (8 a 128 caracteres).");
        var u=await usuarios.BuscarEmailAsync(email);
        if(u is null || !await repositorio.ConfirmarAsync(u.IdUsuario,r=>CryptographicOperations.FixedTimeEquals(Encoding.ASCII.GetBytes(r.CodigoHash),Encoding.ASCII.GetBytes(HashCodigo(u.IdUsuario,codigo))),()=>LojaServico.Hash(senha)))
            throw new LojaException("Código inválido ou expirado. Solicite outro código.");
    }
}
