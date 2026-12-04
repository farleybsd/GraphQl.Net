namespace RestApi.Features.Teams;

public enum TeamStatus
{
    Available,
    OnMission,
}

public enum MissionStatus
{
    InProgress,
    Complete,
}

public enum TeamSortField
{
    Name,
    TotalPowerLevel,
}

public sealed record TeamSummaryResponse(
    Guid Id,
    string Name,
    int TotalPowerLevel,
    TeamStatus Status,
    int HeroCount,
    DateTimeOffset CreatedAt,
    DateTimeOffset? UpdatedAt
);

public sealed record TeamResponse(
    Guid Id,
    string Name,
    int TotalPowerLevel,
    TeamStatus Status,
    IReadOnlyList<TeamHeroResponse> Heroes,
    IReadOnlyList<MissionResponse> Missions,
    DateTimeOffset CreatedAt,
    DateTimeOffset? UpdatedAt
);

public sealed record TeamHeroResponse(Guid Id, string Name, string Alias, int PowerLevel);

public sealed record MissionResponse(
    Guid Id,
    string Description,
    MissionStatus Status,
    DateTimeOffset CreatedAt,
    DateTimeOffset? UpdatedAt
);

/// <param name="Name">Nome da equipe (máx. 100).</param>
public sealed record CreateTeamRequest(string Name);

/// <param name="HeroId">Id do herói que entra na equipe.</param>
public sealed record AddHeroToTeamRequest(Guid HeroId);

/// <param name="Description">Descrição da missão (máx. 500).</param>
public sealed record ExecuteMissionRequest(string Description);

internal static class TeamDocuments
{
    /// <summary>Campos da equipe: o formato bate com <see cref="TeamResponse"/>.</summary>
    public const string DetailFields =
        "id name totalPowerLevel status createdAt updatedAt "
        + "heroes { id name alias powerLevel } "
        + "missions { id description status createdAt updatedAt }";

    public const string SummaryFields =
        "id name totalPowerLevel status createdAt updatedAt heroes { id }";

    /// <summary>Formato GraphQL do resumo: a contagem de heróis é calculada aqui.</summary>
    public sealed record TeamSummaryNode(
        Guid Id,
        string Name,
        int TotalPowerLevel,
        TeamStatus Status,
        IReadOnlyList<HeroIdNode> Heroes,
        DateTimeOffset CreatedAt,
        DateTimeOffset? UpdatedAt
    )
    {
        public TeamSummaryResponse ToResponse() =>
            new(Id, Name, TotalPowerLevel, Status, Heroes.Count, CreatedAt, UpdatedAt);
    }

    public sealed record HeroIdNode(Guid Id);

    public static string StatusLiteral(TeamStatus status) =>
        status == TeamStatus.OnMission ? "ON_MISSION" : "AVAILABLE";

    public static string Order(TeamSortField field, SortDirection direction) =>
        field == TeamSortField.TotalPowerLevel
            ? $"{{ totalPowerLevel: {direction.ToGraphQL()} }}"
            : $"{{ name: {direction.ToGraphQL()} }}";
}
