using Ardalis.Specification;

namespace Domain.Teams;

// Para mais informações sobre o Specification Pattern, consulte: https://www.ssw.com.au/rules/use-specification-pattern/
public sealed class TeamSpec : Specification<Team>
{
    public static TeamSpec ById(TeamId teamId)
    {
        var spec = new TeamSpec();
        spec.Query
            .Where(t => t.Id == teamId)
            .Include(t => t.Missions)
            .Include(t => t.Heroes);
        return spec;
    }
}
