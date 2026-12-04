using static RestApi.Features.Teams.TeamDocuments;

namespace RestApi.Features.Teams;

public static class GetTeams
{
    /// <param name="Search">Busca por nome (contém).</param>
    /// <param name="Status">Filtra pelo status da equipe.</param>
    /// <param name="SortBy">Campo de ordenação (padrão: Name).</param>
    /// <param name="SortDirection">Direção da ordenação (padrão: Asc).</param>
    public sealed record Query(
        string? Search,
        TeamStatus? Status,
        TeamSortField? SortBy,
        SortDirection? SortDirection,
        int? PageSize,
        string? After,
        string? Before
    ) : ICursorPaging;

    private sealed record Data(Connection<TeamSummaryNode> Teams);

    public static RouteHandlerBuilder MapGetTeams(this RouteGroupBuilder group) =>
        group
            .MapGet("/", Handle)
            .WithName("GetTeams")
            .WithSummary("Lista equipes")
            .WithDescription("Query GraphQL `teams`, com busca, filtro por status e paginação por cursor.")
            .Produces<PagedResponse<TeamSummaryResponse>>();

    private static async Task<IResult> Handle(
        [AsParameters] Query query,
        GraphQLClient client,
        CancellationToken ct
    )
    {
        var builder = new GraphQLOperationBuilder();
        List<string> arguments = [.. builder.Paging(query.PageSize ?? 10, query.After, query.Before)];

        List<string> filters = [];
        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var search = builder.Variable("search", "String!", query.Search.Trim());
            filters.Add($"{{ name: {{ contains: {search} }} }}");
        }
        if (query.Status is { } status)
            filters.Add($"{{ status: {{ eq: {StatusLiteral(status)} }} }}");
        if (filters.Count > 0)
            arguments.Add($"where: {{ and: [{string.Join(", ", filters)}] }}");

        var order = Order(query.SortBy ?? TeamSortField.Name, query.SortDirection ?? SortDirection.Asc);
        arguments.Add($"order: [{order}]");

        var operation = builder.BuildQuery(
            "GetTeams",
            $$"""
            teams({{string.Join(", ", arguments)}}) {
              totalCount
              pageInfo { hasNextPage hasPreviousPage startCursor endCursor }
              nodes { {{SummaryFields}} }
            }
            """
        );

        var result = await client.QueryAsync<Data>(operation, ct);
        return result
            .Then(data => PagedResponse<TeamSummaryNode>.From(data.Teams).Map(t => t.ToResponse()))
            .ToOk();
    }
}
