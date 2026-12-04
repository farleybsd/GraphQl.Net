namespace RestApi.Features.Heroes;

public static class GetHeroById
{
    // O schema não tem `heroById` nem filtro por id: a busca percorre `heroes` em páginas de 50.
    // Uma query heroById na WebApi resolveria isso numa única chamada.
    private const int MaxPages = 20;

    private sealed record Data(Connection<HeroResponse> Heroes);

    public static RouteHandlerBuilder MapGetHeroById(this RouteGroupBuilder group) =>
        group
            .MapGet("/{id:guid}", Handle)
            .WithName("GetHeroById")
            .WithSummary("Busca um herói pelo id")
            .WithDescription(
                "O schema GraphQL não expõe `heroById`, então a busca pagina a query `heroes`."
            )
            .Produces<HeroResponse>()
            .ProducesProblem(StatusCodes.Status404NotFound);

    private static async Task<IResult> Handle(Guid id, GraphQLClient client, CancellationToken ct)
    {
        string? after = null;

        for (var page = 0; page < MaxPages; page++)
        {
            var builder = new GraphQLOperationBuilder();
            var paging = string.Join(", ", builder.Paging(GraphQLOperationBuilder.MaxPageSize, after, null));
            var operation = builder.BuildQuery(
                "FindHero",
                $"heroes({paging}, order: [{{ name: ASC }}]) {{ pageInfo {{ hasNextPage hasPreviousPage startCursor endCursor }} totalCount nodes {{ {HeroDocuments.Fields} }} }}"
            );

            var result = await client.QueryAsync<Data>(operation, ct);
            if (result.IsError)
                return result.Errors.ToProblem();

            var connection = result.Value.Heroes;
            if (connection.Nodes?.FirstOrDefault(h => h.Id == id) is { } hero)
                return Results.Ok(hero);

            if (!connection.PageInfo.HasNextPage)
                break;

            after = connection.PageInfo.EndCursor;
        }

        return new List<Error> { Error.NotFound("Hero.NotFound", $"Herói {id} não encontrado.") }.ToProblem();
    }
}
