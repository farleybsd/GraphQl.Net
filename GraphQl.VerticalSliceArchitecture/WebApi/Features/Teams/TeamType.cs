using Domain.Heroes;
using Domain.Teams;
using WebApi.Features.Heroes;

namespace WebApi.Features.Teams;

[ObjectType<Team>]
public static partial class TeamType
{
    static partial void Configure(IObjectTypeDescriptor<Team> descriptor)
    {
        // Lista de permissões: sem ela, métodos como ExecuteMission viram campos do esquema
        // e o ErrorOr.Error que eles retornam colide com a interface Error das mutações.
        descriptor.BindFieldsExplicitly();

        descriptor.Field(t => t.Id);
        descriptor.Field(t => t.Name);
        descriptor.Field(t => t.TotalPowerLevel);
        descriptor.Field(t => t.Status);
        descriptor.Field(t => t.CreatedAt);
        descriptor.Field(t => t.UpdatedAt);
    }

    // Os DataLoaders evitam o problema N+1; sem eles, as coleções viriam vazias, pois não há Include.
    public static async Task<IReadOnlyList<Hero>> GetHeroesAsync(
        [Parent] Team team,
        IHeroesByTeamIdDataLoader heroesByTeamId,
        CancellationToken cancellationToken)
        => await heroesByTeamId.LoadAsync(team.Id, cancellationToken) ?? [];

    public static async Task<IReadOnlyList<Mission>> GetMissionsAsync(
        [Parent] Team team,
        IMissionsByTeamIdDataLoader missionsByTeamId,
        CancellationToken cancellationToken)
        => await missionsByTeamId.LoadAsync(team.Id, cancellationToken) ?? [];
}
