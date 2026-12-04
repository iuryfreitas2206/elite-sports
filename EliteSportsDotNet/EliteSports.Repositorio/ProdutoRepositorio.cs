using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using EliteSports.Modelos;

namespace EliteSports.Repositorio;

public class ProdutoRepositorio
{
    private readonly string _connectionString;

    static ProdutoRepositorio()
    {
        DefaultTypeMap.MatchNamesWithUnderscores = true;
    }

    public ProdutoRepositorio(string connectionString)
    {
        _connectionString = connectionString;
    }

    public async Task<IEnumerable<ProdutoConsulta>> ConsultarAsync(int? idCategoria = null)
    {
        using var conexao = new SqlConnection(_connectionString);
        await conexao.OpenAsync();

        // Mantém a procedure já instalada no banco EliteSports.
        var produtos = (await conexao.QueryAsync<ProdutoConsulta>(
            "dbo.usp_consultar_produtos",
            new { id_categoria = idCategoria },
            commandType: CommandType.StoredProcedure
        )).Where(p => p.Ativo).GroupBy(p => p.IdProduto)
          .Select(g => g.First()).OrderBy(p => p.IdProduto).ToList();

        if (produtos.Count == 0) return produtos;

        // Uma única consulta parametrizada recupera as variações dos produtos.
        var variacoes = await conexao.QueryAsync<ProdutoVariacao>(@"
            SELECT id_variacao, id_produto, cor, tamanho, estoque, imagem
            FROM dbo.produto_variacoes
            WHERE id_produto IN @Ids
            ORDER BY id_variacao;",
            new { Ids = produtos.Select(p => p.IdProduto).ToArray() });

        var porProduto = variacoes.ToLookup(v => v.IdProduto);
        foreach (var produto in produtos)
            produto.Variacoes = porProduto[produto.IdProduto].ToList();

        return produtos;
    }
}
