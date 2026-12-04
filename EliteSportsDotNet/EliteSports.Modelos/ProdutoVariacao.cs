namespace EliteSports.Modelos;

public class ProdutoVariacao
{
    public int IdVariacao { get; set; }
    public int IdProduto { get; set; }
    public string? Cor { get; set; }
    public string? Tamanho { get; set; }
    public int Estoque { get; set; }
    public string? Imagem { get; set; }
}
