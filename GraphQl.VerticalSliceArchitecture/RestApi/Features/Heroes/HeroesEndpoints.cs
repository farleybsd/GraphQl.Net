namespace RestApi.Features.Heroes;

public static class HeroesEndpoints
{
    public static IEndpointRouteBuilder MapHeroesEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/heroes").WithTags("Heróis");

        group.MapGetHeroes();
        group.MapGetHeroById();
        group.MapCreateHero();
        group.MapUpdateHero();

        return app;
    }
}
