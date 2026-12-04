using Domain.Teams;
using WebApi.Features.Heroes.UpdateHero;

namespace WebApi.Features.Teams.ExecuteMission;

public class ExecuteMissionInputValidator : AbstractValidator<ExecuteMissionInput>
{
    public ExecuteMissionInputValidator()
    {
        RuleFor(v => v.TeamId)
            .NotEmptyId(id => id.Value);

        RuleFor(v => v.Description)
            .NotEmpty()
            .MaximumLength(Mission.DescriptionMaxLength);
    }
}
