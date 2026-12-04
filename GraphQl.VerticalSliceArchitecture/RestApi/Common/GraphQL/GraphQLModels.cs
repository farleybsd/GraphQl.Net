using System.Text.Json;
using System.Text.Json.Serialization;

namespace RestApi.Common.GraphQL;

/// <summary>Operação pronta para enviar: documento, nome e variáveis.</summary>
public sealed record GraphQLOperation(
    string Query,
    string OperationName,
    IReadOnlyDictionary<string, object?> Variables
);

/// <summary>Envelope padrão de resposta do GraphQL.</summary>
public sealed record GraphQLResponse<TData>(TData? Data, IReadOnlyList<GraphQLError>? Errors);

public sealed record GraphQLError(string Message, JsonElement? Extensions);

/// <summary>
/// Os documentos de mutation usam aliases (<c>payload:</c> e <c>result:</c>) para que toda
/// mutation tenha o mesmo formato, independentemente do nome do campo no schema.
/// </summary>
public sealed record MutationData<T>(MutationPayload<T>? Payload);

public sealed record MutationPayload<T>(T? Result, IReadOnlyList<PayloadError>? Errors);

/// <summary>
/// Erros da convenção de mutations do Hot Chocolate: InputValidationError, NotFoundError e
/// ConflictError.
/// </summary>
public sealed record PayloadError(
    [property: JsonPropertyName("__typename")] string TypeName,
    string Message,
    string? Code,
    IReadOnlyList<InputValidationFailure>? Failures
);

public sealed record InputValidationFailure(string Field, string Message);

/// <summary>Connection do Relay (paginação por cursor).</summary>
public sealed record Connection<T>(PageInfo PageInfo, IReadOnlyList<T>? Nodes, int TotalCount);

public sealed record PageInfo(
    bool HasNextPage,
    bool HasPreviousPage,
    string? StartCursor,
    string? EndCursor
);
