using Domain.Teams;

namespace WebApi.Features.Teams.GetAllTeams;

/// <summary>Uma página de equipes, no formato de uma conexão Relay.</summary>
/// <remarks>
/// Intencionalmente sem ordenação — consulte <see cref="Heroes.GetAllHeroes.GetAllHeroesQuery"/> para entender por que o uso de
/// <c>OrderBy</c> aqui desabilitaria o argumento <c>order</c>.
/// </remarks>
[QueryType]
public static partial class GetAllTeamsQuery
{
    [UsePaging]
    [UseFiltering<TeamFilterType>]
    [UseSorting<TeamSortType>]
    public static IQueryable<Team> GetTeams(ApplicationDbContext dbContext) => dbContext.Teams;
}
