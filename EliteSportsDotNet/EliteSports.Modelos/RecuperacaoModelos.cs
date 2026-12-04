using System.Text.Json.Serialization;
namespace EliteSports.Modelos;
public record SolicitarRecuperacao(string? Email);
public record ConfirmarRecuperacao(string? Email, string? Codigo, [property: JsonPropertyName("novaSenha")] string? NovaSenha);
public class RegistroRecuperacao
{
    public string CodigoHash { get; set; } = "";
    public int Tentativas { get; set; }
    public bool Expirado { get; set; }
}
