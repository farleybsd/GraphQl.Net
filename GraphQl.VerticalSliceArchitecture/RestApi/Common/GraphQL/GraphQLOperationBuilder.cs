using System.Text.RegularExpressions;

namespace RestApi.Common.GraphQL;

/// <summary>
/// Monta queries dinâmicas respeitando a análise de custo do Hot Chocolate (maxFieldCost = 1000).
/// <para>
/// Quando <c>where</c>, <c>order</c> ou <c>first</c> chegam como variáveis, a análise estática
/// assume o pior caso e rejeita a query (HC0047). Por isso só valores livres (texto de busca,
/// cursores) viram variáveis. Tamanho de página, ordenação e enums entram como literais, sempre
/// vindos de valores conhecidos (enums do C# ou números limitados), nunca de texto do usuário.
/// </para>
/// </summary>
public sealed partial class GraphQLOperationBuilder
{
    public const int MaxPageSize = 50;

    private readonly List<string> _definitions = [];
    private readonly Dictionary<string, object?> _variables = [];

    /// <summary>Declara uma variável e devolve a referência (<c>$nome</c>) para usar no corpo.</summary>
    public string Variable(string name, string type, object? value)
    {
        _definitions.Add($"${name}: {type}");
        _variables[name] = value;
        return $"${name}";
    }

    /// <summary>Argumentos de paginação: <c>first</c>/<c>last</c> literais e cursores como variáveis.</summary>
    public IEnumerable<string> Paging(int pageSize, string? after, string? before)
    {
        var size = Math.Clamp(pageSize, 1, MaxPageSize);

        if (!string.IsNullOrWhiteSpace(before))
        {
            yield return $"last: {size}";
            yield return $"before: {Variable("before", "String", before)}";
            yield break;
        }

        yield return $"first: {size}";
        if (!string.IsNullOrWhiteSpace(after))
            yield return $"after: {Variable("after", "String", after)}";
    }

    public GraphQLOperation BuildQuery(string operationName, string selection)
    {
        var definitions = _definitions.Count > 0 ? $"({string.Join(", ", _definitions)})" : "";
        return new GraphQLOperation(
            Compact($"query {operationName}{definitions} {{ {selection} }}"),
            operationName,
            _variables
        );
    }

    /// <summary>Remove espaços extras: as queries vão na URL (GET).</summary>
    public static string Compact(string document) => Whitespace().Replace(document, " ").Trim();

    /// <summary>
    /// Seleção dos erros do payload. Só pode incluir fragments de tipos que pertencem à union de
    /// erros daquela mutation, senão o Hot Chocolate rejeita o documento.
    /// </summary>
    public static string ErrorsSelection(params string[] typesWithCode)
    {
        var codes = string.Concat(typesWithCode.Select(t => $" ... on {t} {{ code }}"));
        return "errors { __typename ... on Error { message }"
            + " ... on InputValidationError { failures { field message } }"
            + codes
            + " }";
    }

    [GeneratedRegex(@"\s+")]
    private static partial Regex Whitespace();
}

public enum SortDirection
{
    Asc,
    Desc,
}

public static class SortDirectionExtensions
{
    public static string ToGraphQL(this SortDirection direction) =>
        direction == SortDirection.Desc ? "DESC" : "ASC";
}
