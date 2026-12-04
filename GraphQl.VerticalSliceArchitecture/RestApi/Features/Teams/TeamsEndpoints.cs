namespace RestApi.Features.Teams;

public static class TeamsEndpoints
{
    public static IEndpointRouteBuilder MapTeamsEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/teams").WithTags("Equipes");

        group.MapGetTeams();
        group.MapGetTeamById();
        group.MapTeamMutations();

        return app;
    }
}
