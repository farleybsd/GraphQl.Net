using Domain.Heroes;

namespace WebApi.Features.Heroes.GetAllHeroes;

[QueryType]
public static partial class GetAllHeroesQuery
{
    /// <summary>Uma página de heróis, no formato de uma conexão Relay.</summary>
    /// <remarks>
    /// A ordem do middleware é fixa: a paginação é executada por último; portanto, a filtragem e a ordenação definem a consulta
    /// antes que ela seja segmentada. Inverter os atributos faria com que a paginação ocorresse sobre toda a tabela, para só então filtrar a página resultante.
    /// <para>
    /// A consulta é retornada sem ordenação intencionalmente. O middleware de ordenação não intervém caso o
    /// resolver já tenha ordenado o <c>IQueryable</c>; assim, um <c>OrderBy</c> neste ponto faria com que o
    /// argumento <c>order</c> fosse ignorado silenciosamente. Clientes que percorrem toda a lista por meio de paginação devem fornecer o parâmetro
    /// <c>order</c>, o que também garante a estabilidade dos cursores.
    /// </para>
    /// </remarks>
    [UsePaging]
    [UseFiltering<HeroFilterType>]
    [UseSorting<HeroSortType>]
    public static IQueryable<Hero> GetHeroes(ApplicationDbContext dbContext) => dbContext.Heroes;
}
