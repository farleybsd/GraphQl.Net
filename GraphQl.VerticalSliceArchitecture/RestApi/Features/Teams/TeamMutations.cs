namespace RestApi.Features.Teams;

/// <summary>
/// Mutations de equipe. Todas retornam a equipe completa (<see cref="TeamResponse"/>), como o
/// payload GraphQL.
/// </summary>
public static class TeamMutations
{
    private static string Document(string operation, string field, string inputType, params string[] errorsWithCode) =>
        $$"""
        mutation {{operation}}($input: {{inputType}}!) {
          payload: {{field}}(input: $input) {
            result: team { {{TeamDocuments.DetailFields}} }
            {{GraphQLOperationBuilder.ErrorsSelection(errorsWithCode)}}
          }
        }
        """;

    private static readonly string CreateTeamDocument =
        Document("CreateTeam", "createTeam", "CreateTeamInput");

    private static readonly string AddHeroDocument =
        Document("AddHeroToTeam", "addHeroToTeam", "AddHeroToTeamInput", "NotFoundError");

    private static readonly string ExecuteMissionDocument =
        Document("ExecuteMission", "executeMission", "ExecuteMissionInput", "NotFoundError", "ConflictError");

    private static readonly string CompleteMissionDocument =
        Document("CompleteMission", "completeMission", "CompleteMissionInput", "NotFoundError", "ConflictError");

    public static void MapTeamMutations(this RouteGroupBuilder group)
    {
        group
            .MapPost("/", CreateTeam)
            .WithName("CreateTeam")
            .WithSummary("Cria uma equipe")
            .WithDescription("Mutation GraphQL `createTeam`.")
            .Produces<TeamResponse>(StatusCodes.Status201Created)
            .ProducesValidationProblem();

        group
            .MapPost("/{id:guid}/heroes", AddHero)
            .WithName("AddHeroToTeam")
            .WithSummary("Adiciona um herói à equipe")
            .WithDescription("Mutation GraphQL `addHeroToTeam`. O poder total da equipe é recalculado.")
            .Produces<TeamResponse>()
            .ProducesValidationProblem()
            .ProducesProblem(StatusCodes.Status404NotFound);

        group
            .MapPost("/{id:guid}/missions", ExecuteMission)
            .WithName("ExecuteMission")
            .WithSummary("Inicia uma missão")
            .WithDescription(
                "Mutation GraphQL `executeMission`. A equipe precisa estar disponível e ter heróis; "
                    + "o status passa para OnMission."
            )
            .Produces<TeamResponse>()
            .ProducesValidationProblem()
            .ProducesProblem(StatusCodes.Status404NotFound)
            .ProducesProblem(StatusCodes.Status409Conflict);

        group
            .MapPost("/{id:guid}/missions/current/complete", CompleteMission)
            .WithName("CompleteMission")
            .WithSummary("Conclui a missão atual")
            .WithDescription("Mutation GraphQL `completeMission`. A equipe volta a ficar disponível.")
            .Produces<TeamResponse>()
            .ProducesProblem(StatusCodes.Status404NotFound)
            .ProducesProblem(StatusCodes.Status409Conflict);
    }

    private static async Task<IResult> CreateTeam(
        CreateTeamRequest request,
        GraphQLClient client,
        CancellationToken ct
    )
    {
        var result = await client.MutateAsync<TeamResponse>("CreateTeam", CreateTeamDocument, request, ct);
        return result.ToCreated(team => $"/api/teams/{team.Id}");
    }

    private static async Task<IResult> AddHero(
        Guid id,
        AddHeroToTeamRequest request,
        GraphQLClient client,
        CancellationToken ct
    )
    {
        var input = new { teamId = id, request.HeroId };
        var result = await client.MutateAsync<TeamResponse>("AddHeroToTeam", AddHeroDocument, input, ct);
        return result.ToOk();
    }

    private static async Task<IResult> ExecuteMission(
        Guid id,
        ExecuteMissionRequest request,
        GraphQLClient client,
        CancellationToken ct
    )
    {
        var input = new { teamId = id, request.Description };
        var result = await client.MutateAsync<TeamResponse>("ExecuteMission", ExecuteMissionDocument, input, ct);
        return result.ToOk();
    }

    private static async Task<IResult> CompleteMission(
        Guid id,
        GraphQLClient client,
        CancellationToken ct
    )
    {
        var input = new { teamId = id };
        var result = await client.MutateAsync<TeamResponse>("CompleteMission", CompleteMissionDocument, input, ct);
        return result.ToOk();
    }
}
