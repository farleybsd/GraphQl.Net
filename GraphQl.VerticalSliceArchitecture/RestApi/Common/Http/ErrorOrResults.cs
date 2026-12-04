namespace RestApi.Common.Http;

/// <summary>Converte <see cref="ErrorOr{T}"/> em respostas HTTP com ProblemDetails (RFC 9457).</summary>
public static class ErrorOrResults
{
    public static IResult ToOk<T>(this ErrorOr<T> result) =>
        result.Match(value => Results.Ok(value), ToProblem);

    public static IResult ToCreated<T>(this ErrorOr<T> result, Func<T, string> location) =>
        result.Match(value => Results.Created(location(value), value), ToProblem);

    public static IResult ToProblem(this List<Error> errors)
    {
        if (errors.Count > 0 && errors.All(e => e.Type == ErrorType.Validation))
        {
            var fields = errors
                .GroupBy(e => e.Code)
                .ToDictionary(g => g.Key, g => g.Select(e => e.Description).ToArray());
            return Results.ValidationProblem(fields, title: "Um ou mais campos são inválidos.");
        }

        var error = errors.FirstOrDefault(e => e.Type != ErrorType.Validation);

        var (status, title) = error switch
        {
            { Type: ErrorType.NotFound } => (StatusCodes.Status404NotFound, "Recurso não encontrado"),
            { Type: ErrorType.Conflict } => (StatusCodes.Status409Conflict, "Conflito"),
            { Code: GraphQLErrors.UnavailableCode } => (
                StatusCodes.Status503ServiceUnavailable,
                "WebApi GraphQL indisponível"
            ),
            { Code: GraphQLErrors.UpstreamCode } => (
                StatusCodes.Status502BadGateway,
                "Erro na WebApi GraphQL"
            ),
            _ => (StatusCodes.Status500InternalServerError, "Erro inesperado"),
        };

        return Results.Problem(
            statusCode: status,
            title: title,
            detail: error.Description,
            extensions: new Dictionary<string, object?> { ["code"] = error.Code }
        );
    }
}
