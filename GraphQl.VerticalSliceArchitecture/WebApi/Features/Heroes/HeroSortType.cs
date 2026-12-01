using Domain.Heroes;
using HotChocolate.Data.Sorting;

namespace WebApi.Features.Heroes;

/// <summary>Os campos pelos quais quem faz a chamada pode ordenar os heróis. Uma lista de permissões, assim como no caso do tipo de filtro.</summary>
public sealed class HeroSortType : SortInputType<Hero>
{
    protected override void Configure(ISortInputTypeDescriptor<Hero> descriptor)
    {
        descriptor.BindFieldsExplicitly();

        descriptor.Field(h => h.Name);
        descriptor.Field(h => h.Alias);
        descriptor.Field(h => h.PowerLevel);
    }
}
