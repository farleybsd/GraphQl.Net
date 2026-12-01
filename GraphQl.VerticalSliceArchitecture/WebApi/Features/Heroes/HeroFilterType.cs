using Domain.Heroes;
using HotChocolate.Data.Filters;

namespace WebApi.Features.Heroes;

/// <summary>
/// Os campos pelos quais quem faz a chamada pode filtrar heróis.
/// </summary>
/// <remarks>
/// O uso de <c>BindFieldsExplicitly</c> torna esta uma lista de permissões (allow-list). O comportamento padrão vincula todas as propriedades, o que
/// expõe colunas de auditoria e o identificador fortemente tipado no esquema público, permitindo que o cliente crie
/// uma consulta para a qual não existe suporte via índice.
/// </remarks>
public sealed class HeroFilterType : FilterInputType<Hero>
{
    protected override void Configure(IFilterInputTypeDescriptor<Hero> descriptor)
    {
        descriptor.BindFieldsExplicitly();

        descriptor.Field(h => h.Name);
        descriptor.Field(h => h.Alias);
        descriptor.Field(h => h.PowerLevel);
    }
}
