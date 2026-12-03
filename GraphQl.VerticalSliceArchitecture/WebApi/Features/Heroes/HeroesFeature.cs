using WebApi.Common.Interfaces;

namespace WebApi.Features.Heroes
{
    //ponto reservado para registrar na injeção de dependência os serviços exclusivos da feature Heroes. 
    public sealed class HeroesFeature : IFeature
    {
        public static void ConfigureServices(IServiceCollection services, IConfiguration config)
        {
            // TODO: Add feature-specific services here
        }
    }

}
