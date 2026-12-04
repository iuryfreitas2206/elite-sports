using System.Threading.RateLimiting;
using EliteSports.Negocio;
using EliteSports.Repositorio;
using Microsoft.AspNetCore.Authentication.BearerToken;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers().AddJsonOptions(o =>
    o.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.SnakeCaseLower);
var connectionString = builder.Configuration.GetConnectionString("EliteSports")
    ?? throw new InvalidOperationException("Conexao EliteSports nao configurada.");
builder.Services.AddScoped(_ => new ProdutoRepositorio(connectionString));
builder.Services.AddScoped<ProdutoServico>();
builder.Services.AddScoped(_ => new LojaRepositorio(connectionString));
builder.Services.AddScoped<LojaServico>();
builder.Services.AddAuthentication(BearerTokenDefaults.AuthenticationScheme).AddBearerToken(o =>
    o.BearerTokenExpiration = TimeSpan.FromHours(8));
builder.Services.AddAuthorization();
// Permite somente as origens locais do Flutter durante o desenvolvimento.
if (builder.Environment.IsDevelopment())
{
    builder.Services.AddCors(options => options.AddPolicy("FlutterLocal", policy =>
        policy.WithOrigins("http://localhost:8080", "http://127.0.0.1:8080")
              .WithMethods("GET", "POST", "PUT", "OPTIONS")
              .WithHeaders("Content-Type", "Authorization")));
}
builder.Services.AddOpenApi();
builder.Services.AddScoped(_ => new RecuperacaoRepositorio(connectionString));
builder.Services.AddSingleton(new RecuperacaoOpcoes(builder.Configuration["RESEND_API_KEY"],builder.Configuration["RESEND_FROM_EMAIL"],builder.Configuration["RESET_CODE_SECRET"]));
builder.Services.AddHttpClient<RecuperacaoServico>(c => c.Timeout=TimeSpan.FromSeconds(15));
builder.Services.AddRateLimiter(o => {
    o.RejectionStatusCode=429;
    o.AddPolicy("Recuperacao", context => RateLimitPartition.GetFixedWindowLimiter(context.Connection.RemoteIpAddress?.ToString()??"unknown", _ => new FixedWindowRateLimiterOptions { PermitLimit=10, Window=TimeSpan.FromMinutes(15), QueueLimit=0 }));
    o.OnRejected=async (context, token) => await context.HttpContext.Response.WriteAsJsonAsync(new { mensagem="Muitas tentativas. Tente novamente mais tarde." },token);
});
var app = builder.Build();
if (app.Environment.IsDevelopment()) app.MapOpenApi();
else { app.UseHsts(); app.UseHttpsRedirection(); }
app.UseStatusCodePages(async ctx => {
    var response = ctx.HttpContext.Response;
    if (response.StatusCode is 401 or 403)
        await response.WriteAsJsonAsync(new { mensagem = "Sessao invalida ou acesso nao autorizado. Entre novamente." });
});
app.UseRouting();
if (app.Environment.IsDevelopment()) app.UseCors("FlutterLocal");
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
