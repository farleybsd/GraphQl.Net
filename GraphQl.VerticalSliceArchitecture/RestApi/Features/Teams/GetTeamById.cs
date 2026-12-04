namespace RestApi.Features.Teams;

public static class GetTeamById
{
    private sealed record Data(TeamResponse? Team);

    public static RouteHandlerBuilder MapGetTeamById(this RouteGroupBuilder group) =>
        group
            .MapGet("/{id:guid}", Handle)
            .WithName("GetTeamById")
            .WithSummary("Busca uma equipe pelo id")
            .WithDescription("Query GraphQL `teamById`, com heróis e histórico de missões.")
            .Produces<TeamResponse>()
            .ProducesProblem(StatusCodes.Status404NotFound);

    private static async Task<IResult> Handle(Guid id, GraphQLClient client, CancellationToken ct)
    {
        var builder = new GraphQLOperationBuilder();
        var teamId = builder.Variable("teamId", "TeamId!", id);
        var operation = builder.BuildQuery(
            "GetTeamById",
            $"team: teamById(teamId: {teamId}) {{ {TeamDocuments.DetailFields} }}"
        );

        var result = await client.QueryAsync<Data>(operation, ct);
        if (result.IsError)
            return result.Errors.ToProblem();

        return result.Value.Team is { } team
            ? Results.Ok(team)
            : new List<Error> { Error.NotFound("Team.NotFound", $"Equipe {id} não encontrada.") }.ToProblem();
    }
}
