using Ardalis.Specification.EntityFrameworkCore;
using Domain.Teams;
using WebApi.Common.GraphQL.Erros;

namespace WebApi.Features.Teams.CompleteMission;

[MutationType]
public static partial class CompleteMissionMutation
{
    [Error<InputValidationError>]
    [Error<NotFoundError>]
    [Error<ConflictError>]
    public static async Task<Team> CompleteMissionAsync(
        CompleteMissionInput input,
        IValidator<CompleteMissionInput> validator,
        ApplicationDbContext dbContext,
        CancellationToken cancellationToken
        )
    {
        await validator.ValidateAndThrowAsync(input, cancellationToken);

        var team = await dbContext.Teams
                      .WithSpecification(TeamSpec.ById(input.TeamId))
                      .FirstOrDefaultAsync(cancellationToken)
                  ?? throw new NotFoundException(TeamErrors.NotFound);

        team.CompleteCurrentMission().ThrowOnError();

        await dbContext.SaveChangesAsync(cancellationToken);

        return team;
    }
}
