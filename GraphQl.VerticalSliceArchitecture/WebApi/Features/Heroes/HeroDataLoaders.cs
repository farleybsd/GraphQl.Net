using Domain.Heroes;
using Domain.Teams;

namespace WebApi.Features.Heroes;

/// <summary>
/// Carrega heróis em lote, de modo que a obtenção de um campo para uma lista de elementos pai resulte em uma única consulta, em vez de uma consulta por elemento pai.
/// </summary>
/// <remarks>
/// O gerador de código-fonte transforma cada método em uma classe <c>DataLoader</c> e em uma interface, cujo nome é derivado do nome do método com a remoção do prefixo <c>Get</c> e do sufixo <c>Async</c>:
/// <c>GetHeroesByTeamIdAsync</c> torna-se <c>IHeroesByTeamIdDataLoader</c>.
///busca os heróis de vários times de uma só vez, para evitar o problema N+1 (uma query por time ao listar times com seus heróis).
/// </remarks>

public static class HeroDataLoaders
{
    /// <remarks>
    /// Um ​​DataLoader de grupo — o valor é um array, pois uma equipe possui vários heróis. O loader
    /// gerado retorna null para uma chave que não possui heróis; portanto, quem o invoca converte
    /// esse resultado em uma lista vazia.
    /// </remarks>

    [DataLoader]
    public static async Task<Dictionary<TeamId, Hero[]>> GetHeroesByTeamIdAsync(
        IReadOnlyList<TeamId> teamIds,
        ApplicationDbContext dbContext,
        CancellationToken cancellationToken)
        => await  dbContext.Heroes
            .Where(h => h.TeamId != null && teamIds.Contains(h.TeamId.Value))
            .GroupBy(h => h.TeamId!.Value)
            .Select(g => new { g.Key, Heroes = g.OrderBy(h => h.Name).ToArray() })
            .ToDictionaryAsync(g => g.Key, g => g.Heroes, cancellationToken);
}
