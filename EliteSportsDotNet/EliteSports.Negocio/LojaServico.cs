using System.Net.Mail;
using System.Security.Cryptography;
using EliteSports.Modelos;
using EliteSports.Repositorio;
namespace EliteSports.Negocio;

public class LojaServico(LojaRepositorio repositorio)
{
    private const int Iteracoes = 600000;
    internal static string Hash(string senha)
    {
        var salt = RandomNumberGenerator.GetBytes(16);
        var hash = Rfc2898DeriveBytes.Pbkdf2(senha,salt,Iteracoes,HashAlgorithmName.SHA256,32);
        return $"pbkdf2-sha256${Iteracoes}${Convert.ToBase64String(salt)}${Convert.ToBase64String(hash)}";
    }
    private static bool Confere(string senha,string armazenado)
    {
        var p=armazenado.Split('$');
        if(p.Length!=4 || p[0]!="pbkdf2-sha256" || p[1]!=Iteracoes.ToString()) return false;
        try
        {
            var salt=Convert.FromBase64String(p[2]);
            var esperado=Convert.FromBase64String(p[3]);
            return salt.Length==16 && esperado.Length==32 && CryptographicOperations.FixedTimeEquals(esperado,Rfc2898DeriveBytes.Pbkdf2(senha,salt,Iteracoes,HashAlgorithmName.SHA256,32));
        }
        catch(FormatException) { return false; }
    }
    public async Task<UsuarioLoja> CadastrarAsync(CadastroLoja d)
    {
        var nome=d.Nome?.Trim()??""; var email=d.Email?.Trim().ToLowerInvariant()??"";
        var cpf=new string((d.Cpf??"").Where(char.IsAsciiDigit).ToArray());
        var tel=d.Telefone?.Trim(); var senha=d.Senha??"";
        if(nome.Length is <1 or >120 || email.Length>150 || !MailAddress.TryCreate(email,out var endereco) || endereco.Address!=email || cpf.Length!=11 || senha.Length is <6 or >128 || tel?.Length>20)
            throw new LojaException("Confira nome, e-mail, CPF (11 dígitos), telefone e senha (6 a 128 caracteres).");
        var u=new UsuarioLoja { Nome=nome,Email=email,Cpf=cpf,Telefone=string.IsNullOrEmpty(tel)?null:tel,SenhaHash=Hash(senha) };
        u.IdUsuario=await repositorio.CadastrarAsync(u);
        return u;
    }
    public async Task<UsuarioLoja> LoginAsync(LoginLoja d)
    {
        var email=d.Email?.Trim().ToLowerInvariant()??""; var senha=d.Senha??"";
        if(email.Length is <1 or >150 || senha.Length is <1 or >128) throw new LojaException("E-mail ou senha incorretos.",401);
        var u=await repositorio.BuscarEmailAsync(email);
        if(u is null || !Confere(senha,u.SenhaHash)) throw new LojaException("E-mail ou senha incorretos.",401);
        return u;
    }
    public async Task<UsuarioLoja> UsuarioAsync(int id) => await repositorio.BuscarUsuarioAsync(id) ?? throw new LojaException("Usuário não encontrado.",404);
    public async Task EditarAsync(int id,EdicaoLoja d)
    {
        var nome=d.Nome?.Trim()??""; var tel=d.Telefone?.Trim();
        if(nome.Length is <1 or >120 || tel?.Length>20) throw new LojaException("Confira nome e telefone.");
        if(!await repositorio.EditarAsync(id,nome,string.IsNullOrEmpty(tel)?null:tel)) throw new LojaException("Usuário não encontrado.",404);
    }
    public Task<CompraResultado> ComprarAsync(int id,CompraLoja d)
    {
        if(d.IdUsuario!=id) throw new LojaException("Acesso não autorizado.",403);
        if(d.Itens is null || d.Itens.Count is <1 or >100 || d.Itens.Any(i=>i is null || string.IsNullOrWhiteSpace(i.Nome) || i.Nome.Length>120 || i.Qtd is <1 or >100 || i.Cor?.Length>50 || i.Tamanho?.Length>10))
            throw new LojaException("Confira os produtos e quantidades do carrinho.");
        return repositorio.ComprarAsync(id,d.Itens);
    }
    public Task<List<PedidoLoja>> PedidosAsync(int id) => repositorio.PedidosAsync(id);
}
