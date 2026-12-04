namespace RestApi.Common.Http;

/// <summary>Página de resultados com paginação por cursor.</summary>
/// <param name="Items">Itens da página.</param>
/// <param name="TotalCount">Total de itens que atendem ao filtro.</param>
/// <param name="PageInfo">Cursores para navegar: use <c>after=EndCursor</c> ou <c>before=StartCursor</c>.</param>
public sealed record PagedResponse<T>(IReadOnlyList<T> Items, int TotalCount, PageInfo PageInfo)
{
    public static PagedResponse<T> From(Connection<T> connection) =>
        new(connection.Nodes ?? [], connection.TotalCount, connection.PageInfo);

    public PagedResponse<TOut> Map<TOut>(Func<T, TOut> map) =>
        new([.. Items.Select(map)], TotalCount, PageInfo);
}

/// <summary>Parâmetros comuns de paginação por cursor.</summary>
public interface ICursorPaging
{
    /// <summary>Itens por página (1 a 50, padrão 10).</summary>
    int? PageSize { get; }

    /// <summary>Cursor para a próxima página (<c>pageInfo.endCursor</c>).</summary>
    string? After { get; }

    /// <summary>Cursor para a página anterior (<c>pageInfo.startCursor</c>).</summary>
    string? Before { get; }
}
