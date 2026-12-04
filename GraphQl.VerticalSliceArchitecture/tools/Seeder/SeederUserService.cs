using WebApi.Common.Interfaces;

namespace Seeder;

public class SeederUserService : ICurrentUserService
{
    public string? UserId => "Seeder";
}
