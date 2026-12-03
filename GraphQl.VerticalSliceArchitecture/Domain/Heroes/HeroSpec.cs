using Ardalis.Specification;

namespace Domain.Heroes;


// Para mais informações sobre o Specification Pattern, consulte: https://www.ssw.com.au/rules/use-specification-pattern/
public sealed class HeroSpec : Specification<Hero>
{
    public static HeroSpec ById(HeroId heroId)
    {
        var spec = new HeroSpec();
        spec.Query.Where(h => h.Id == heroId);
        return spec;
    }
}
