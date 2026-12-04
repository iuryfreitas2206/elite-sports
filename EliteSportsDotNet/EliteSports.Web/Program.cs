using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.Cookies;
using EliteSports.Negocio;
using EliteSports.Repositorio;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllersWithViews().AddJsonOptions(options =>
    options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.SnakeCaseLower);

// Conexao com SQL Server
var connectionString = builder.Configuration
    .GetConnectionString("EliteSports")
    ?? throw new InvalidOperationException(
        "Conexao EliteSports nao configurada."
    );

// Registra repositorio e servico
builder.Services.AddScoped(
    _ => new ProdutoRepositorio(connectionString)
);

builder.Services.AddScoped<ProdutoServico>();

builder.Services.AddScoped(_ => new LojaRepositorio(connectionString));
builder.Services.AddScoped<LojaServico>();
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(o =>
{
    o.Cookie.Name = "EliteSports.Sessao";
    o.Cookie.HttpOnly = true;
    o.Cookie.SameSite = SameSiteMode.Strict;
    o.Cookie.SecurePolicy = builder.Environment.IsDevelopment() ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;
    o.ExpireTimeSpan = TimeSpan.FromHours(8);
    o.Events.OnRedirectToLogin = async ctx => { ctx.Response.StatusCode = 401; await ctx.Response.WriteAsJsonAsync(new { mensagem = "Faça login novamente." }); };
    o.Events.OnRedirectToAccessDenied = async ctx => { ctx.Response.StatusCode = 403; await ctx.Response.WriteAsJsonAsync(new { mensagem = "Acesso não autorizado." }); };
});
builder.Services.AddScoped(_ => new RecuperacaoRepositorio(connectionString));
builder.Services.AddSingleton(new RecuperacaoOpcoes(builder.Configuration["RESEND_API_KEY"],builder.Configuration["RESEND_FROM_EMAIL"],builder.Configuration["RESET_CODE_SECRET"]));
builder.Services.AddHttpClient<RecuperacaoServico>(c => c.Timeout=TimeSpan.FromSeconds(15));
builder.Services.AddRateLimiter(o => {
    o.RejectionStatusCode=429;
    o.AddPolicy("Recuperacao", context => RateLimitPartition.GetFixedWindowLimiter(context.Connection.RemoteIpAddress?.ToString()??"unknown", _ => new FixedWindowRateLimiterOptions { PermitLimit=10, Window=TimeSpan.FromMinutes(15), QueueLimit=0 }));
    o.OnRejected=async (context, token) => await context.HttpContext.Response.WriteAsJsonAsync(new { mensagem="Muitas tentativas. Tente novamente mais tarde." },token);
});
var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseRouting();

app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapStaticAssets();
app.MapControllers();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}")
    .WithStaticAssets();


app.Run();
