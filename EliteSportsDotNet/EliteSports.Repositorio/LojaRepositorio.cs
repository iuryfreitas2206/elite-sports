using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using EliteSports.Modelos;
namespace EliteSports.Repositorio;

public class LojaRepositorio(string connectionString)
{
    static LojaRepositorio() => DefaultTypeMap.MatchNamesWithUnderscores = true;
    private const string CamposUsuario = "id_usuario, nome, email, cpf, telefone, senha_hash";
    public async Task<UsuarioLoja?> BuscarEmailAsync(string email)
    {
        using var c = new SqlConnection(connectionString);
        return await c.QuerySingleOrDefaultAsync<UsuarioLoja>($"SELECT TOP (1) {CamposUsuario} FROM dbo.usuarios WHERE email=@email", new { email });
    }
    public async Task<UsuarioLoja?> BuscarUsuarioAsync(int id)
    {
        using var c = new SqlConnection(connectionString);
        return await c.QuerySingleOrDefaultAsync<UsuarioLoja>($"SELECT {CamposUsuario} FROM dbo.usuarios WHERE id_usuario=@id", new { id });
    }
    public async Task<int> CadastrarAsync(UsuarioLoja u)
    {
        using var c = new SqlConnection(connectionString);
        await c.OpenAsync();
        // Serializa a verificação de duplicidade e a gravação do cadastro.
        using var t = c.BeginTransaction(IsolationLevel.Serializable);
        var existe = await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM dbo.usuarios WITH (UPDLOCK,HOLDLOCK) WHERE email=@Email OR cpf=@Cpf", u, t);
        if (existe != 0) throw new LojaException("E-mail ou CPF já cadastrado.",409);
        int id = await c.ExecuteScalarAsync<int>("""
            INSERT INTO dbo.usuarios(nome,email,cpf,telefone,senha_hash)
            VALUES (@Nome,@Email,@Cpf,@Telefone,@SenhaHash);
            SELECT CAST(SCOPE_IDENTITY() AS int);
            """, u, t);
        t.Commit();
        return id;
    }
    public async Task<bool> EditarAsync(int id, string nome, string? telefone)
    {
        using var c = new SqlConnection(connectionString);
        return await c.ExecuteAsync("UPDATE dbo.usuarios SET nome=@nome, telefone=@telefone, data_atualizacao=SYSDATETIME() WHERE id_usuario=@id",new { id,nome,telefone }) == 1;
    }
    public async Task<CompraResultado> ComprarAsync(int idUsuario, List<ItemCarrinhoLoja> itens)
    {
        using var c = new SqlConnection(connectionString);
        await c.OpenAsync();
        using var t = c.BeginTransaction();
        // Cabeçalho, itens e estoque são confirmados juntos; Dispose desfaz uma transação não confirmada.
        if (await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM dbo.usuarios WHERE id_usuario=@idUsuario",new { idUsuario },t) != 1)
            throw new LojaException("Usuário não encontrado.",404);
        var id = await c.ExecuteScalarAsync<int>("""
            INSERT INTO dbo.pedidos(id_usuario,status,valor_produtos,valor_frete,valor_total)
            VALUES (@idUsuario,N'Pedido realizado',0,0,0);
            SELECT CAST(SCOPE_IDENTITY() AS int);
            """,new { idUsuario },t);
        decimal total = 0;
        foreach (var item in itens.OrderBy(i=>i.Nome).ThenBy(i=>i.Cor).ThenBy(i=>i.Tamanho))
        {
            var cor = item.Cor?.Trim();
            var tamanho = item.Tamanho?.Trim();
            var v = await c.QueryFirstOrDefaultAsync<VariacaoCompra>("""
                SELECT TOP (1) pv.id_variacao,p.nome,p.preco
                FROM dbo.produto_variacoes pv WITH (UPDLOCK,HOLDLOCK)
                INNER JOIN dbo.produtos p ON p.id_produto=pv.id_produto
                WHERE p.nome=@Nome AND p.ativo=1
                  AND (pv.cor=@cor OR ((@cor IS NULL OR @cor=N'Única') AND (pv.cor IS NULL OR pv.cor=N'Única')))
                  AND (pv.tamanho=@tamanho OR ((@tamanho IS NULL OR @tamanho=N'Único') AND (pv.tamanho IS NULL OR pv.tamanho=N'Único')))
                ORDER BY pv.id_variacao;
                """,new { item.Nome,cor,tamanho },t);
            if(v is null) throw new LojaException($"Variação não encontrada: {item.Nome}.",409);
            int alterados = await c.ExecuteAsync("""
                UPDATE dbo.produto_variacoes SET estoque=estoque-@Qtd
                WHERE id_variacao=@IdVariacao AND estoque>=@Qtd;
                """,new { item.Qtd,v.IdVariacao },t);
            if(alterados != 1) throw new LojaException($"Estoque insuficiente: {item.Nome}.",409);
            await c.ExecuteAsync("""
                INSERT INTO dbo.itens_pedido(id_pedido,id_variacao,nome_produto,preco_unitario,quantidade)
                VALUES (@id,@IdVariacao,@Nome,@Preco,@Qtd);
                """,new { id,v.IdVariacao,v.Nome,v.Preco,item.Qtd },t);
            total += v.Preco*item.Qtd;
        }
        await c.ExecuteAsync("UPDATE dbo.pedidos SET valor_produtos=@total, valor_total=@total WHERE id_pedido=@id",new { id,total },t);
        t.Commit();
        return new(id,total);
    }
    public async Task<List<PedidoLoja>> PedidosAsync(int idUsuario)
    {
        using var c = new SqlConnection(connectionString);
        await c.OpenAsync();
        var pedidos = (await c.QueryAsync<PedidoLoja>("SELECT id_pedido,data_pedido,status,valor_produtos,valor_frete,valor_total FROM dbo.pedidos WHERE id_usuario=@idUsuario ORDER BY data_pedido DESC,id_pedido DESC",new { idUsuario })).ToList();
        foreach(var p in pedidos)
            p.Itens = (await c.QueryAsync<ItemPedidoLoja>("""
                SELECT ip.id_item,ip.id_variacao,ip.nome_produto,ip.preco_unitario,ip.quantidade,pv.cor,pv.tamanho,pv.imagem
                FROM dbo.itens_pedido ip INNER JOIN dbo.produto_variacoes pv ON pv.id_variacao=ip.id_variacao
                WHERE ip.id_pedido=@IdPedido ORDER BY ip.id_item;
                """,new { p.IdPedido })).ToList();
        return pedidos;
    }
}
