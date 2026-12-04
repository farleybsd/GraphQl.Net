using WebApi.Features.Heroes.UpdateHero;

namespace WebApi.Features.Teams.CompleteMission;

public class CompleteMissionInputValidator : AbstractValidator<CompleteMissionInput>
{
    public CompleteMissionInputValidator()
    {
        RuleFor(v => v.TeamId)
            .NotEmptyId(id => id.Value);
    }
}
