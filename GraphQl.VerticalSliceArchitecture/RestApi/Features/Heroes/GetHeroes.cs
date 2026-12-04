namespace RestApi.Features.Heroes;

public static class GetHeroes
{
    /// <param name="Search">Busca por nome ou codinome (contém).</param>
    /// <param name="SortBy">Campo de ordenação (padrão: PowerLevel).</param>
    /// <param name="SortDirection">Direção da ordenação (padrão: Desc).</param>
    public sealed record Query(
        string? Search,
        HeroSortField? SortBy,
        SortDirection? SortDirection,
        int? PageSize,
        string? After,
        string? Before
    ) : ICursorPaging;

    private sealed record Data(Connection<HeroResponse> Heroes);

    public static RouteHandlerBuilder MapGetHeroes(this RouteGroupBuilder group) =>
        group
            .MapGet("/", Handle)
            .WithName("GetHeroes")
            .WithSummary("Lista heróis")
            .WithDescription("Query GraphQL `heroes`, com busca, ordenação e paginação por cursor.")
            .Produces<PagedResponse<HeroResponse>>();

    private static async Task<IResult> Handle(
        [AsParameters] Query query,
        GraphQLClient client,
        CancellationToken ct
    )
    {
        var builder = new GraphQLOperationBuilder();
        List<string> arguments = [.. builder.Paging(query.PageSize ?? 10, query.After, query.Before)];

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var search = builder.Variable("search", "String!", query.Search.Trim());
            arguments.Add(
                $"where: {{ or: [{{ name: {{ contains: {search} }} }}, {{ alias: {{ contains: {search} }} }}] }}"
            );
        }

        var order = HeroDocuments.Order(
            query.SortBy ?? HeroSortField.PowerLevel,
            query.SortDirection ?? SortDirection.Desc
        );
        arguments.Add($"order: [{order}, {{ alias: ASC }}]");

        var operation = builder.BuildQuery(
            "GetHeroes",
            $$"""
            heroes({{string.Join(", ", arguments)}}) {
              totalCount
              pageInfo { hasNextPage hasPreviousPage startCursor endCursor }
              nodes { {{HeroDocuments.Fields}} }
            }
            """
        );

        var result = await client.QueryAsync<Data>(operation, ct);
        return result.Then(data => PagedResponse<HeroResponse>.From(data.Heroes)).ToOk();
    }
}
