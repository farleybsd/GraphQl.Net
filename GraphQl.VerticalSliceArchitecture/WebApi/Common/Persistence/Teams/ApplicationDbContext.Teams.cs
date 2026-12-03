using Domain.Teams;

namespace WebApi.Common.Persistence;

// Preserva o namespace em classes parciais
// ReSharper disable once CheckNamespace
public partial class ApplicationDbContext
{
    public DbSet<Team> Teams => AggregateRootSet<Team>();
}
