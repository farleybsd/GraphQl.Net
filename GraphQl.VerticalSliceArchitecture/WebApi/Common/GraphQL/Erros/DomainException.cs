namespace WebApi.Common.GraphQL.Erros;

/// <summary>
/// Transporta um <see cref="ErrorOr.Error"/> para fora de um resolver, permitindo que as convenções de mutação
/// do HotChocolate o convertam em um item tipado dentro da união de erros da mutação.
/// </summary>
/// <remarks>
/// A camada de domínio retorna <c>ErrorOr</c> e nunca lança exceções para violações de regras de negócio.
/// O lançamento da exceção ocorre aqui, na camada periférica, pois um erro declarado com <c>[Error&lt;T&gt;]</c>
/// só é incluído no payload quando o resolver o lança. Existe uma relação de um tipo de exceção para cada
/// tipo de erro no GraphQL: as convenções determinam a classe de erro com base na exceção recebida pelo
/// seu construtor; portanto, duas classes de erro não podem compartilhar a mesma exceção.
/// </remarks>
public abstract class DomainException(Error error) : Exception(error.Description)
{
    /// <remarks>
    /// Intencionalmente interna. Uma propriedade pública exporia <c>ErrorOr.Error</c> ao construtor de esquema, o qual tentaria registrar um tipo de objeto chamado <c>Error</c>, gerando um conflito com a interface de erro que já pertence às convenções de mutação.
    /// </remarks>
    internal Error Error { get; } = error;
}

public sealed class NotFoundException(Error error) : DomainException(error);

public sealed class ConflictException(Error error) : DomainException(error);
