using Domain.Teams;

namespace WebApi.Features.Teams.GetTeam;

[QueryType]
public static partial class GetTeamQuery
{
    /// <summary>Uma equipe por ID, ou nulo caso nenhuma equipe possua esse ID.</summary>
    /// <remarks>
    /// Sem <c>Include</c>: os campos de heróis e missões são resolvidos por seus próprios DataLoaders, e
    /// apenas quando o cliente os solicita.
    /// </remarks>

    public static async Task<Team?> GetTeamByIdAsync(
       TeamId teamId,
        ApplicationDbContext dbContext,
        CancellationToken cancellationToken)
        => await dbContext.Teams.FirstOrDefaultAsync(t => t.Id == teamId, cancellationToken);

}
