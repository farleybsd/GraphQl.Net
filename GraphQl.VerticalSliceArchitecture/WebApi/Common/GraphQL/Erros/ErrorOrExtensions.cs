namespace WebApi.Common.GraphQL.Erros;

/// <summary>
/// Lança a exceção correspondente ao primeiro erro, de modo que a união de erros da mutação a receba.
/// </summary>
/// <remarks>
/// Apenas o primeiro erro é lançado. As convenções de mutação do GraphQL modelam um erro por exceção e, de qualquer forma, as operações de domínio são interrompidas na primeira regra violada.
/// </remarks>
public static class ErrorOrExtensions
{
    public static void ThrowOnError(this IErrorOr result)
    {
        ThrowIfNull(result);

        if (!result.IsError || result.Errors is not { Count: > 0 } errors)
            return;

        var error = errors[0];

        throw error.Type switch
        {
            ErrorType.NotFound => new NotFoundException(error),
            ErrorType.Conflict => new ConflictException(error),

            // Um ​​tipo de erro não mapeado acabaria passando pelo esquema de forma silenciosa,
            // surgindo como um erro genérico de nível superior, sem código associado.
            // Indicar a falha de maneira explícita revela qual mapeamento está faltando.
            _ =>  new NotSupportedException(
                $"Nenhum erro GraphQL foi mapeado para {nameof(ErrorType)}.{error.Type} (error codigo '{error.Code}').")
        };
    }
}
