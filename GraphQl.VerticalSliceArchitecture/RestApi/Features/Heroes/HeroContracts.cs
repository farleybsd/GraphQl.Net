namespace RestApi.Features.Heroes;

public sealed record HeroResponse(
    Guid Id,
    string Name,
    string Alias,
    int PowerLevel,
    IReadOnlyList<PowerDto> Powers,
    HeroTeamResponse? Team,
    DateTimeOffset CreatedAt,
    DateTimeOffset? UpdatedAt
);

public sealed record PowerDto(string Name, int PowerLevel);

public sealed record HeroTeamResponse(Guid Id, string Name);

/// <summary>Dados para criar ou atualizar um herói. O nível de poder é a soma dos poderes.</summary>
/// <param name="Name">Nome real (máx. 100).</param>
/// <param name="Alias">Codinome (máx. 100).</param>
/// <param name="Powers">Poderes: nome (máx. 50) e nível de 1 a 10.</param>
public sealed record HeroRequest(string Name, string Alias, IReadOnlyList<PowerDto> Powers);

public enum HeroSortField
{
    Name,
    Alias,
    PowerLevel,
}

internal static class HeroDocuments
{
    /// <summary>Campos do herói: o formato bate com <see cref="HeroResponse"/>.</summary>
    public const string Fields =
        "id name alias powerLevel powers { name powerLevel } team { id name } createdAt updatedAt";

    public static string Order(HeroSortField field, SortDirection direction) =>
        field switch
        {
            HeroSortField.Name => $"{{ name: {direction.ToGraphQL()} }}",
            HeroSortField.Alias => $"{{ alias: {direction.ToGraphQL()} }}",
            _ => $"{{ powerLevel: {direction.ToGraphQL()} }}",
        };
}
