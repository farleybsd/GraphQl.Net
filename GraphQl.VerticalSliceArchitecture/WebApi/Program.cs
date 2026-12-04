using ServiceDefaults;
using WebApi.Host;
using WebApi.Host.Extensions;

var builder = WebApplication.CreateBuilder(args);
builder.AddWebApi();
builder.AddApplication();
builder.AddInfrastructure();
builder.Services.ConfigureFeatures(builder.Configuration, typeof(Program).Assembly);

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
}
else
{
    /// O valor padrão do HSTS é de 30 dias. Talvez você queira alterar esse valor para cenários de produção; consulte https://aka.ms/aspnetcore-hsts.see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseWebSockets();

app.UseEventualConsistencyMiddleware();
// The GraphQL endpoint, and in development the Nitro IDE, both live at /graphql.
app.MapGraphQL();

app.MapDefaultEndpoints();

// Run(), plus the schema commands: `dotnet run -- schema export` writes the SDL.
app.RunWithGraphQLCommands(args);

// Necessário para os testes de integração (WebApplicationFactory).
namespace WebApi
{
    public partial class Program;
}
