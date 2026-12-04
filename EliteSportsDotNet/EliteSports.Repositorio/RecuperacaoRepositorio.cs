using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using EliteSports.Modelos;
namespace EliteSports.Repositorio;
public class RecuperacaoRepositorio(string connectionString)
{
    public async Task<bool> GravarAsync(int id, string hash)
    {
        using var c = new SqlConnection(connectionString);
        await c.OpenAsync();
        using var t = c.BeginTransaction(IsolationLevel.Serializable);
        if (await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM dbo.usuarios WITH (UPDLOCK,HOLDLOCK) WHERE id_usuario=@id", new { id }, t) != 1) return false;
        var chave = id.ToString(System.Globalization.CultureInfo.InvariantCulture);
        if (await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM dbo.recuperacao_senha WHERE id_usuario=@chave AND enviado_em>DATEADD(second,-60,SYSUTCDATETIME())", new { chave }, t) > 0) return false;
        await c.ExecuteAsync("DELETE FROM dbo.recuperacao_senha WHERE id_usuario=@chave", new { chave }, t);
        await c.ExecuteAsync("INSERT INTO dbo.recuperacao_senha(id_usuario,codigo_hash,expira_em,enviado_em,tentativas) VALUES(@chave,@hash,DATEADD(minute,10,SYSUTCDATETIME()),SYSUTCDATETIME(),0)",new { chave,hash },t);
        t.Commit(); return true;
    }
    public async Task CancelarAsync(int id,string hash)
    {
        using var c = new SqlConnection(connectionString);
        var chave=id.ToString(System.Globalization.CultureInfo.InvariantCulture);
        await c.ExecuteAsync("DELETE FROM dbo.recuperacao_senha WHERE id_usuario=@chave AND codigo_hash=@hash", new { chave,hash });
    }
    public async Task<bool> ConfirmarAsync(int id, Func<RegistroRecuperacao,bool> validar, Func<string> gerarSenhaHash)
    {
        using var c = new SqlConnection(connectionString);
        await c.OpenAsync();
        using var t=c.BeginTransaction(IsolationLevel.Serializable);
        if (await c.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM dbo.usuarios WITH (UPDLOCK,HOLDLOCK) WHERE id_usuario=@id",new { id },t)!=1) return false;
        var chave=id.ToString(System.Globalization.CultureInfo.InvariantCulture);
        var r=await c.QuerySingleOrDefaultAsync<RegistroRecuperacao>("SELECT codigo_hash AS CodigoHash, tentativas AS Tentativas, CAST(CASE WHEN expira_em<=SYSUTCDATETIME() THEN 1 ELSE 0 END AS bit) AS Expirado FROM dbo.recuperacao_senha WITH (UPDLOCK,HOLDLOCK) WHERE id_usuario=@chave",new { chave },t);
        if(r is null || r.Expirado || r.Tentativas>=5) return false;
        if(!validar(r)) {
            await c.ExecuteAsync("UPDATE dbo.recuperacao_senha SET tentativas=tentativas+1 WHERE id_usuario=@chave",new { chave },t);
            t.Commit(); return false;
        }
        var hash=gerarSenhaHash();
        if(await c.ExecuteAsync("UPDATE dbo.usuarios SET senha_hash=@hash,data_atualizacao=SYSDATETIME() WHERE id_usuario=@id",new { id,hash },t)!=1) return false;
        await c.ExecuteAsync("DELETE FROM dbo.recuperacao_senha WHERE id_usuario=@chave",new { chave },t);
        t.Commit(); return true;
    }
}
