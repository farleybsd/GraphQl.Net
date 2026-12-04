using Ardalis.Specification.EntityFrameworkCore;
using Domain.Teams;
using WebApi.Common.GraphQL.Erros;

namespace WebApi.Features.Teams.ExecuteMission;

[MutationType]

/// <summary>Envia uma equipe disponível em uma nova missão.</summary>
/// <remarks>
/// O parâmetro <c>ThrowOnError</c> converte o resultado <c>ErrorOr</c> do domínio na exceção que as convenções de mutação
/// incluem no payload — neste caso, um <c>ConflictError</c> quando a equipe já está em missão ou
/// não possui heróis.
/// </remarks>
public static partial class ExecuteMissionMutation
{
    [Error<InputValidationError>]
    [Error<NotFoundError>]
    [Error<ConflictError>]
    public static async Task<Team> ExecuteMissionAsync(
         ExecuteMissionInput input,
         IValidator<ExecuteMissionInput> validator,
         ApplicationDbContext dbContext,
         CancellationToken cancellationToken
        )
    {
        await validator.ValidateAndThrowAsync(input, cancellationToken);

        var team = await dbContext.Teams
                       .WithSpecification(TeamSpec.ById(input.TeamId))
                       .FirstOrDefaultAsync(cancellationToken)
                   ?? throw new NotFoundException(TeamErrors.NotFound);

        team.ExecuteMission(input.Description).ThrowOnError();

        await dbContext.SaveChangesAsync(cancellationToken);

        return team;
    }
}
