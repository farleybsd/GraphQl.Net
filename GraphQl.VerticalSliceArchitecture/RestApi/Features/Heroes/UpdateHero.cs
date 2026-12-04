namespace RestApi.Features.Heroes;

public static class UpdateHero
{
    private static readonly string Document = $$"""
        mutation UpdateHero($input: UpdateHeroInput!) {
          payload: updateHero(input: $input) {
            result: hero { {{HeroDocuments.Fields}} }
            {{GraphQLOperationBuilder.ErrorsSelection("NotFoundError")}}
          }
        }
        """;

    public static RouteHandlerBuilder MapUpdateHero(this RouteGroupBuilder group) =>
        group
            .MapPut("/{id:guid}", Handle)
            .WithName("UpdateHero")
            .WithSummary("Atualiza um herói")
            .WithDescription(
                "Mutation GraphQL `updateHero`. Substitui nome, codinome e poderes; o poder total "
                    + "da equipe é recalculado e a subscription `heroPowerLevelUpdated` é disparada."
            )
            .Produces<HeroResponse>()
            .ProducesValidationProblem()
            .ProducesProblem(StatusCodes.Status404NotFound);

    private static async Task<IResult> Handle(
        Guid id,
        HeroRequest request,
        GraphQLClient client,
        CancellationToken ct
    )
    {
        var input = new
        {
            heroId = id,
            request.Name,
            request.Alias,
            request.Powers,
        };
        var result = await client.MutateAsync<HeroResponse>("UpdateHero", Document, input, ct);
        return result.ToOk();
    }
}
