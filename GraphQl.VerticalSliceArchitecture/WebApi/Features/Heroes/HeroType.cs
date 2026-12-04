using Domain.Heroes;
using Domain.Teams;
using WebApi.Features.Teams;

namespace WebApi.Features.Heroes;

/// <summary>
/// A estrutura GraphQL do agregado <see cref="Hero"/>.
/// </summary>
/// <remarks>
/// O mapeamento é definido aqui, em vez de por meio de atributos na entidade, mantendo a camada de domínio livre de dependências do GraphQL. Ele reside no nível de funcionalidade (feature), e não em uma fatia (slice) específica: todas as fatias relacionadas a "hero" retornam este mesmo tipo. Essa é, inclusive, a essência de um grafo: um único "Hero", independentemente de qual campo tenha levado o cliente até ele.
/// </remarks>

[ObjectType<Hero>]
public static partial class HeroType
{
    static partial void Configure(IObjectTypeDescriptor<Hero> descriptor)
    {
        descriptor.Description("A hero, with the powers that add up to their power level.");

        // Uma lista de permissões, pois, por padrão, todos os membros públicos da entidade são incluídos — inclusive
        // seu comportamento. `UpdatePowers` e `PopDomainEvents` passariam a ser campos do esquema, e qualquer método de domínio adicionado posteriormente integraria a API pública de forma implícita.
        descriptor.BindFieldsExplicitly();

        descriptor.Field(h => h.Id);
        descriptor.Field(h => h.Name);
        descriptor.Field(h => h.Alias);
        descriptor.Field(h => h.PowerLevel);
        descriptor.Field(h => h.Powers);
        descriptor.Field(h => h.CreatedAt);
        descriptor.Field(h => h.UpdatedAt);
    }


    /// <summary>A equipe à qual este herói pertence, ou null caso ele não esteja atribuído a nenhuma.</summary>
    public static async Task<Team?> GetTeamAsync(
        [Parent] Hero hero,
        ITeamByIdDataLoader teamById,
        CancellationToken cancellationToken)
        => hero.TeamId is null ? null : await teamById.LoadAsync(hero.TeamId.Value, cancellationToken);
}
