namespace RestApi.Features.Heroes;

public static class CreateHero
{
    private static readonly string Document = $$"""
        mutation CreateHero($input: CreateHeroInput!) {
          payload: createHero(input: $input) {
            result: hero { {{HeroDocuments.Fields}} }
            {{GraphQLOperationBuilder.ErrorsSelection()}}
          }
        }
        """;

    public static RouteHandlerBuilder MapCreateHero(this RouteGroupBuilder group) =>
        group
            .MapPost("/", Handle)
            .WithName("CreateHero")
            .WithSummary("Cria um herói")
            .WithDescription("Mutation GraphQL `createHero`.")
            .Produces<HeroResponse>(StatusCodes.Status201Created)
            .ProducesValidationProblem();

    private static async Task<IResult> Handle(
        HeroRequest request,
        GraphQLClient client,
        CancellationToken ct
    )
    {
        var result = await client.MutateAsync<HeroResponse>("CreateHero", Document, request, ct);
        return result.ToCreated(hero => $"/api/heroes/{hero.Id}");
    }
}
