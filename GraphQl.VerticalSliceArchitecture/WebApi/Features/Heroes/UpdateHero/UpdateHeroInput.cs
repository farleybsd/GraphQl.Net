using Domain.Heroes;

namespace WebApi.Features.Heroes.UpdateHero;

public sealed record UpdateHeroInput(
    HeroId HeroId,
    string Name,
    string Alias,
    IReadOnlyList<UpdateHeroPowerInput> Powers);

public sealed record UpdateHeroPowerInput(string Name, int PowerLevel);

