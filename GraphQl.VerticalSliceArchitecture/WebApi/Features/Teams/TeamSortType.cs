using Domain.Teams;
using HotChocolate.Data.Sorting;

namespace WebApi.Features.Teams;


/// <summary>Campos pelos quais quem faz a chamada pode ordenar as equipes.</summary>
public sealed class TeamSortType : SortInputType<Team>
{
    protected override void Configure(ISortInputTypeDescriptor<Team> descriptor)
    {
        descriptor.BindFieldsExplicitly();

        descriptor.Field(t => t.Name);
        descriptor.Field(t => t.TotalPowerLevel);
    }
}
