using Domain.Base.Interfaces;

namespace WebApi.Common.Events;

/// <summary>
/// Lida com um tipo específico de evento de domínio. As implementações residem no segmento (slice) que reage ao evento,
/// e não no segmento que o dispara.
/// </summary>
/// <remarks>
/// Todas as implementações encontradas no assembly são registradas e executadas; portanto, um único evento pode ter vários
/// manipuladores (handlers). Se um manipulador lançar uma exceção, a execução dos manipuladores subsequentes é interrompida — veja <see cref="DomainEventDispatcher"/>.
/// </remarks>

public interface IDomainEventHandler<in TEvent>
    where TEvent : IDomainEvent
{
    Task HandleAsync(TEvent domainEvent, CancellationToken cancellationToken);
}
