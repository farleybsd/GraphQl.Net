using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Polly.CircuitBreaker;
using Polly.Timeout;

namespace RestApi.Common.GraphQL;

/// <summary>
/// Cliente da WebApi GraphQL.
/// <para>
/// Queries vão por GET e mutations por POST. Assim a política de retry (configurada só para
/// métodos seguros) repete leituras após falhas transitórias, mas nunca repete uma mutation, o
/// que poderia, por exemplo, criar o mesmo herói duas vezes.
/// </para>
/// </summary>
public sealed class GraphQLClient(HttpClient http, ILogger<GraphQLClient> logger)
{
    public static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        // Enums do GraphQL (AVAILABLE, ON_MISSION, IN_PROGRESS) <-> enums do C# (OnMission...).
        Converters = { new JsonStringEnumConverter(JsonNamingPolicy.SnakeCaseUpper) },
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
    };

    public async Task<ErrorOr<TData>> QueryAsync<TData>(
        GraphQLOperation operation,
        CancellationToken ct
    )
    {
        var url = new StringBuilder("?query=").Append(Uri.EscapeDataString(operation.Query));
        url.Append("&operationName=").Append(Uri.EscapeDataString(operation.OperationName));
        if (operation.Variables.Count > 0)
        {
            var variables = JsonSerializer.Serialize(operation.Variables, JsonOptions);
            url.Append("&variables=").Append(Uri.EscapeDataString(variables));
        }

        using var request = new HttpRequestMessage(HttpMethod.Get, url.ToString());
        return await SendAsync<TData>(request, operation.OperationName, ct);
    }

    /// <summary>
    /// Executa uma mutation cujo documento usa os aliases <c>payload:</c> e <c>result:</c>, e
    /// converte os erros do payload (validação, não encontrado, conflito) em <see cref="Error"/>.
    /// </summary>
    public async Task<ErrorOr<TResult>> MutateAsync<TResult>(
        string operationName,
        string document,
        object input,
        CancellationToken ct
    )
        where TResult : class
    {
        var body = new
        {
            query = GraphQLOperationBuilder.Compact(document),
            operationName,
            variables = new { input },
        };

        using var request = new HttpRequestMessage(HttpMethod.Post, "")
        {
            Content = JsonContent.Create(body, options: JsonOptions),
        };

        var response = await SendAsync<MutationData<TResult>>(request, operationName, ct);
        if (response.IsError)
            return response.Errors;

        var payload = response.Value.Payload;
        if (payload?.Errors is { Count: > 0 } errors)
            return GraphQLErrors.FromPayload(errors);

        if (payload?.Result is null)
            return GraphQLErrors.Upstream(operationName, "A mutation não retornou resultado.");

        return payload.Result;
    }

    private async Task<ErrorOr<TData>> SendAsync<TData>(
        HttpRequestMessage request,
        string operationName,
        CancellationToken ct
    )
    {
        request.Headers.Accept.ParseAdd("application/graphql-response+json");
        request.Headers.Accept.ParseAdd("application/json");
        request.Headers.Add("GraphQL-Preflight", "1");

        HttpResponseMessage response;
        try
        {
            response = await http.SendAsync(request, ct);
        }
        catch (Exception ex)
            when (ex
                    is HttpRequestException
                        or TimeoutRejectedException
                        or BrokenCircuitException
                        or TaskCanceledException
                && !ct.IsCancellationRequested
            )
        {
            logger.GraphQLUnavailable(ex, operationName);
            return GraphQLErrors.Unavailable(operationName);
        }

        using (response)
        {
            // Com application/graphql-response+json, o Hot Chocolate responde 4xx/5xx quando
            // a operação falha, mas o corpo continua sendo uma resposta GraphQL com "errors".
            GraphQLResponse<TData>? body = null;
            try
            {
                body = await response.Content.ReadFromJsonAsync<GraphQLResponse<TData>>(
                    JsonOptions,
                    ct
                );
            }
            catch (JsonException ex)
            {
                logger.GraphQLInvalidResponse(ex, operationName, (int)response.StatusCode);
            }

            if (body?.Errors is { Count: > 0 } errors)
            {
                logger.GraphQLErrors(operationName, string.Join(" | ", errors.Select(e => e.Message)));
                return errors
                    .Select(e => GraphQLErrors.Upstream(operationName, e.Message))
                    .ToList();
            }

            if (body is null || !response.IsSuccessStatusCode)
            {
                return GraphQLErrors.Upstream(
                    operationName,
                    $"A WebApi GraphQL respondeu {(int)response.StatusCode}."
                );
            }

            return body.Data is { } data
                ? data
                : GraphQLErrors.Upstream(operationName, "A resposta não trouxe dados.");
        }
    }
}

internal static partial class GraphQLClientLog
{
    [LoggerMessage(LogLevel.Warning, "WebApi GraphQL indisponível ao executar {Operation}")]
    public static partial void GraphQLUnavailable(
        this ILogger logger,
        Exception exception,
        string operation
    );

    [LoggerMessage(LogLevel.Warning, "Resposta inválida da WebApi GraphQL em {Operation} ({Status})")]
    public static partial void GraphQLInvalidResponse(
        this ILogger logger,
        Exception exception,
        string operation,
        int status
    );

    [LoggerMessage(LogLevel.Warning, "Erros GraphQL em {Operation}: {Errors}")]
    public static partial void GraphQLErrors(this ILogger logger, string operation, string errors);
}
