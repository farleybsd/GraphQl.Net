using Domain.Base.Interfaces;
using System.Collections.Concurrent;
using System.Reflection;

namespace WebApi.Common.Events;


/// <summary>
/// Resolve todos os <see cref="IDomainEventHandler{TEvent}"/> registrados para um evento e os executa
/// sequencialmente, cada um em seu próprio escopo de injeção de dependência.
/// </summary>
/// <remarks>
/// Um ​​escopo por manipulador (handler) mantém o <c>ApplicationDbContext</c> desse manipulador separado daquele cujo
/// <c>SaveChanges</c> disparou o evento. Compartilhá-lo faria com que um manipulador salvasse um rastreador de alterações (change tracker)
/// em estado incompleto, além de causar uma reentrada no interceptador que disparou o evento.
/// <para>
/// O uso de reflexão é o custo de um despachante que não depende de uma biblioteca de mensageria: neste ponto, o evento
/// é conhecido apenas como <see cref="IDomainEvent"/>; portanto, a interface concreta do manipulador precisa ser
/// construída em tempo de execução. O resultado é armazenado em cache por tipo de evento.
/// </para>
/// </remarks>
public sealed class DomainEventDispatcher(IServiceScopeFactory scopeFactory) : IDomainEventDispatcher
{
    private static readonly ConcurrentDictionary<Type, HandlerInvoker> Invokers = new();

    public async Task DispatchAsync(IDomainEvent domainEvent, CancellationToken cancellationToken = default)
    {
        ThrowIfNull(domainEvent);

        var invoker = Invokers.GetOrAdd(domainEvent.GetType(), HandlerInvoker.For);

        await using var scope = scopeFactory.CreateAsyncScope();

        foreach (var handler in invoker.ResolveHandlers(scope.ServiceProvider))
            await invoker.InvokeAsync(handler, domainEvent, cancellationToken);
    }

    /// <summary>
    /// The closed handler type for one event type, plus its <c>HandleAsync</c> method.
    /// </summary>
    private sealed class HandlerInvoker
    {
        private readonly Type _handlerType;
        private readonly MethodInfo _handleAsync;

        private HandlerInvoker(Type handlerType, MethodInfo handleAsync)
        {
            _handlerType = handlerType;
            _handleAsync = handleAsync;
        }

        public static HandlerInvoker For(Type eventType)
        {
            var handlerType = typeof(IDomainEventHandler<>).MakeGenericType(eventType);

            var handleAsync = handlerType.GetMethod(nameof(IDomainEventHandler<IDomainEvent>.HandleAsync))
                              ?? throw new InvalidOperationException(
                                  $"{handlerType} does not declare {nameof(IDomainEventHandler<IDomainEvent>.HandleAsync)}.");

            return new HandlerInvoker(handlerType, handleAsync);
        }

        public IEnumerable<object> ResolveHandlers(IServiceProvider services) =>
            services.GetServices(_handlerType).OfType<object>();

        public Task InvokeAsync(object handler, IDomainEvent domainEvent, CancellationToken cancellationToken)
        {
            // DoNotWrapExceptions: a handler that throws before its first await (a non-async method,
            // or an argument guard) would otherwise surface as TargetInvocationException, hiding
            // types callers catch, such as EventualConsistencyException.
            //
            // The method is non-void and returns Task, so a null result means the handler type no
            // longer matches the interface this invoker was built from — a bug, not a no-op.
            return _handleAsync.Invoke(
                       handler,
                       BindingFlags.DoNotWrapExceptions,
                       binder: null,
                       [domainEvent, cancellationToken],
                       culture: null) as Task
                   ?? throw new InvalidOperationException(
                       $"{handler.GetType()}.{nameof(IDomainEventHandler<IDomainEvent>.HandleAsync)} did not return a {nameof(Task)}.");
        }
    }
}

