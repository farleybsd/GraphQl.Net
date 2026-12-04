using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using RestApi.Features.Heroes;
using RestApi.Features.Teams;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddProblemDetails();
builder.Services.AddOpenApi(options =>
    options.AddDocumentTransformer(
        (document, _, _) =>
        {
            document.Info.Title = "Heroes REST API";
            document.Info.Description =
                "API REST que consome a WebApi GraphQL (Hot Chocolate): heróis, equipes e missões.";
            return Task.CompletedTask;
        }
    )
);

// Enums como texto no JSON: "status": "OnMission".
builder.Services.ConfigureHttpJsonOptions(options =>
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter())
);

// Parâmetro inválido (ex.: ?sortBy=xyz) vira 400 com ProblemDetails, também em Development
// (o padrão em Development é lançar a exceção, que o exception handler transformaria em 500).
builder.Services.Configure<RouteHandlerOptions>(options => options.ThrowOnBadRequest = false);

builder.Services.AddGraphQLClient();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference(options =>
        options.WithTitle("Heroes REST API").WithTheme(ScalarTheme.DeepSpace)
    );
    app.MapGet("/", () => Results.Redirect("/scalar")).ExcludeFromDescription();
}

app.MapHeroesEndpoints();
app.MapTeamsEndpoints();

// /alive: o processo está de pé. /health: também alcança a WebApi GraphQL.
app.MapHealthChecks("/alive", new HealthCheckOptions { Predicate = _ => false });
app.MapHealthChecks("/health");

app.Run();

// Necessário para testes de integração (WebApplicationFactory).
public partial class Program;
