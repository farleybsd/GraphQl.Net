using Ardalis.Specification.EntityFrameworkCore;
using Domain.Heroes;
using Domain.Teams;
using WebApi.Common.GraphQL.Erros;

namespace WebApi.Features.Teams.AddHeroToTeam;

[MutationType]
public static partial class AddHeroToTeamMutation
{

    /// <summary>Adiciona um herói existente a uma equipe existente.</summary>
    [Error<InputValidationError>]
    [Error<NotFoundError>]
    public static async Task<Team> AddHeroToTeamAsync(
        AddHeroToTeamInput input,
        IValidator<AddHeroToTeamInput> validator,
        ApplicationDbContext dbContext,
        CancellationToken cancellationToken)
    {
        await validator.ValidateAndThrowAsync(input, cancellationToken);

        var team = await dbContext.Teams
                       .WithSpecification(TeamSpec.ById(input.TeamId))
                       .FirstOrDefaultAsync(cancellationToken)
                   ?? throw new NotFoundException(TeamErrors.NotFound);

        var hero = await dbContext.Heroes
                       .WithSpecification(HeroSpec.ById(input.HeroId))
                       .FirstOrDefaultAsync(cancellationToken)
                   ?? throw new NotFoundException(HeroErrors.NotFound);

        team.AddHero(hero);
        await dbContext.SaveChangesAsync(cancellationToken);

        return team;
    }
}
