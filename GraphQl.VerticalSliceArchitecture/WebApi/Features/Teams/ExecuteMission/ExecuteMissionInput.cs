using Domain.Teams;

namespace WebApi.Features.Teams.ExecuteMission;

public sealed record ExecuteMissionInput(TeamId TeamId, string Description);
