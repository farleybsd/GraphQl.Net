using Domain.Teams;
using HotChocolate.Data.Filters;

namespace WebApi.Features.Teams;

/// <summary>Os campos pelos quais quem faz a chamada pode filtrar as equipes. Uma lista de permissões — veja <see cref="Heroes.HeroFilterType"/>.</summary>
public sealed class TeamFilterType : FilterInputType<Team>
{
    protected override void Configure(IFilterInputTypeDescriptor<Team> descriptor)
    {
        descriptor.BindFieldsExplicitly();

        descriptor.Field(t => t.Name);
        descriptor.Field(t => t.TotalPowerLevel);
        descriptor.Field(t => t.Status);
    }
}
