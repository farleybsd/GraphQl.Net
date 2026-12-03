using Domain.Teams;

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
        descriptor.Field(t => t.Heroes);
        descriptor.Field(t => t.Missions);
        descriptor.Field(t => t.CreatedAt);
        descriptor.Field(t => t.UpdatedAt);
    }
}
