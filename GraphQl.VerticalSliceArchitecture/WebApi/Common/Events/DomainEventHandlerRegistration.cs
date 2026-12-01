using System.Reflection;

namespace WebApi.Common.Events;

public static class DomainEventHandlerRegistration
{
    /// <summary>
    /// Registra o dispatcher e todos os <see cref="IDomainEventHandler{TEvent}"/> presentes no assembly.
    /// </summary>
    /// <remarks>
    /// Os handlers são descobertos, em vez de listados; assim, a adição de um novo componente (slice) com um handler não exige alterações em um arquivo central — o que segue a mesma lógica da descoberta automática de funcionalidades (feature discovery).
    /// </remarks>
    public static IServiceCollection AddDomainEvents(this IServiceCollection services, Assembly assembly)
    {
        ThrowIfNull(assembly);

        services.AddSingleton<IDomainEventDispatcher, DomainEventDispatcher>();

        var handlers = assembly
            .GetTypes()
            .Where(t => t is { IsAbstract: false, IsInterface: false, IsGenericTypeDefinition: false })
            .SelectMany(
                t => t.GetInterfaces()
                    .Where(i => i.IsGenericType && i.GetGenericTypeDefinition() == typeof(IDomainEventHandler<>))
                    .Select(i => (Service: i, Implementation: t)));

        foreach (var (service, implementation) in handlers)
            services.AddScoped(service, implementation);

        return services;
    }
}
