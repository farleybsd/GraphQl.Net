using System.ComponentModel.DataAnnotations;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.Extensions.Http.Resilience;
using Microsoft.Extensions.Options;

namespace RestApi.Common.GraphQL;

public sealed class GraphQLOptions
{
    public const string SectionName = "GraphQL";

    /// <summary>URL completa do endpoint, ex.: http://webapi:8080/graphql.</summary>
    [Required, Url]
    public string Endpoint { get; set; } = "";
}

public static class DependencyInjection
{
    public static IServiceCollection AddGraphQLClient(this IServiceCollection services)
    {
        services
            .AddOptions<GraphQLOptions>()
            .BindConfiguration(GraphQLOptions.SectionName)
            .ValidateDataAnnotations()
            .ValidateOnStart();

        services
            .AddHttpClient<GraphQLClient>(
                (sp, http) =>
                {
                    var endpoint = sp.GetRequiredService<IOptions<GraphQLOptions>>().Value.Endpoint;
                    http.BaseAddress = new Uri(endpoint);
                }
            )
            // Retry, circuit breaker e timeouts. Retry apenas em GET (queries): mutations vão
            // por POST e não são repetidas, porque não são idempotentes.
            .AddStandardResilienceHandler(options => options.Retry.DisableForUnsafeHttpMethods());

        services.AddHealthChecks().AddCheck<GraphQLHealthCheck>("graphql", tags: ["ready"]);

        return services;
    }
}

/// <summary>Pronto apenas quando a WebApi GraphQL responde a uma query mínima.</summary>
public sealed class GraphQLHealthCheck(GraphQLClient client) : IHealthCheck
{
    private static readonly GraphQLOperation Ping = new("query Ping { __typename }", "Ping", new Dictionary<string, object?>());

    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default
    )
    {
        var result = await client.QueryAsync<object>(Ping, cancellationToken);
        return result.IsError
            ? HealthCheckResult.Unhealthy(result.FirstError.Description)
            : HealthCheckResult.Healthy();
    }
}
