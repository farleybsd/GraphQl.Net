using WebApi.Common.Events;
using WebApi.Common.Interfaces;
using WebApi.Common.Services;
using WebApi.Host.Extensions;

namespace WebApi.Host;

public static class DependencyInjection
{
    /// <summary>
    /// Registra os serviços da API: acesso à requisição HTTP, usuário atual e GraphQL.
    /// </summary>
    public static void AddWebApi(this IHostApplicationBuilder builder)
    {
        var services = builder.Services;

        services.AddHttpContextAccessor();

        services.AddScoped<ICurrentUserService, CurrentUserService>();

        builder.AddCustomGraphQL();
    }
    /// <summary>
    /// Registra os serviços da aplicação: validadores (FluentValidation) e eventos de domínio.
    ///</summary>
    public static void AddApplication(this IHostApplicationBuilder builder)
    {
        var applicationAssembly = typeof(DependencyInjection).Assembly;
        var services = builder.Services;

        services.AddValidatorsFromAssembly(applicationAssembly, includeInternalTypes: true);
        services.AddDomainEvents(applicationAssembly);
    }
}
