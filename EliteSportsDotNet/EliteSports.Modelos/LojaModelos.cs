using System.Text.Json.Serialization;
namespace EliteSports.Modelos;

public class UsuarioLoja
{
    public int IdUsuario { get; set; }
    public string Nome { get; set; } = "";
    public string Email { get; set; } = "";
    public string Cpf { get; set; } = "";
    public string? Telefone { get; set; }
    [JsonIgnore] public string SenhaHash { get; set; } = "";
}
public record CadastroLoja(string? Nome, string? Email, string? Cpf, string? Telefone, string? Senha);
public record LoginLoja(string? Email, string? Senha);
public record EdicaoLoja(string? Nome, string? Telefone);
public record ItemCarrinhoLoja(string? Nome, string? Cor, string? Tamanho, int Qtd);
public record CompraLoja(int IdUsuario, List<ItemCarrinhoLoja>? Itens);
public class PedidoLoja
{
    public int IdPedido { get; set; }
    public DateTime? DataPedido { get; set; }
    public string Status { get; set; } = "";
    public decimal ValorProdutos { get; set; }
    public decimal ValorFrete { get; set; }
    public decimal ValorTotal { get; set; }
    public List<ItemPedidoLoja> Itens { get; set; } = [];
}
public class ItemPedidoLoja
{
    public int IdItem { get; set; }
    public int IdVariacao { get; set; }
    public string NomeProduto { get; set; } = "";
    public decimal PrecoUnitario { get; set; }
    public int Quantidade { get; set; }
    public string? Cor { get; set; }
    public string? Tamanho { get; set; }
    public string? Imagem { get; set; }
}
public class VariacaoCompra
{
    public int IdVariacao { get; set; }
    public string Nome { get; set; } = "";
    public decimal Preco { get; set; }
}
public record CompraResultado(int IdPedido, decimal ValorTotal);
public class LojaException(string mensagem, int status = 400) : Exception(mensagem)
{
    public int Status { get; } = status;
}
