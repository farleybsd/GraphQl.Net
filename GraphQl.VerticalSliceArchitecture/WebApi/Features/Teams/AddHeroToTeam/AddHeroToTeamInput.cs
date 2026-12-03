using Domain.Heroes;
using Domain.Teams;

namespace WebApi.Features.Teams.AddHeroToTeam;

public sealed record AddHeroToTeamInput(TeamId TeamId, HeroId HeroId);
