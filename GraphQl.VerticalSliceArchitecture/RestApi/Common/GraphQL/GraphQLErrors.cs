namespace RestApi.Common.GraphQL;

/// <summary>Traduz os erros do GraphQL para <see cref="Error"/> do ErrorOr.</summary>
public static class GraphQLErrors
{
    public const string UpstreamCode = "GraphQL.UpstreamError";
    public const string UnavailableCode = "GraphQL.Unavailable";

    public static Error Upstream(string operation, string message) =>
        Error.Unexpected(UpstreamCode, message, new() { ["operation"] = operation });

    public static Error Unavailable(string operation) =>
        Error.Unexpected(
            UnavailableCode,
            "A WebApi GraphQL não está acessível no momento.",
            new() { ["operation"] = operation }
        );

    public static List<Error> FromPayload(IEnumerable<PayloadError> errors) =>
        errors.SelectMany(FromPayload).ToList();

    private static IEnumerable<Error> FromPayload(PayloadError error) =>
        error.TypeName switch
        {
            "NotFoundError" => [Error.NotFound(error.Code ?? "NotFound", error.Message)],
            "ConflictError" => [Error.Conflict(error.Code ?? "Conflict", error.Message)],
            "InputValidationError" when error.Failures is { Count: > 0 } failures => failures.Select(
                f => Error.Validation(ToCamelCasePath(f.Field), f.Message)
            ),
            "InputValidationError" => [Error.Validation("input", error.Message)],
            _ => [Error.Failure(error.Code ?? error.TypeName, error.Message)],
        };

    /// <summary>"Powers[0].PowerLevel" (FluentValidation) -> "powers[0].powerLevel" (JSON).</summary>
    public static string ToCamelCasePath(string field) =>
        string.Join(
            '.',
            field
                .Split('.')
                .Select(part =>
                    part.Length == 0 ? part : char.ToLowerInvariant(part[0]) + part[1..]
                )
        );
}
