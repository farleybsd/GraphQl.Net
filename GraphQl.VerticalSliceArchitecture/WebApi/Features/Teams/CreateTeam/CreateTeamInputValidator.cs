using Domain.Teams;

namespace WebApi.Features.Teams.CreateTeam;

public class CreateTeamInputValidator : AbstractValidator<CreateTeamInput>
{
    public CreateTeamInputValidator()
    {
        RuleFor(v => v.Name)
            .NotEmpty()
            .MaximumLength(Team.NameMaxLength);
    }
}
