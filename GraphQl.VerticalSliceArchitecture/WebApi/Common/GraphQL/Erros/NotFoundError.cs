namespace WebApi.Common.GraphQL.Erros;


/// <summary>Algo solicitado por quem fez a chamada não existe.</summary>
public sealed class NotFoundError(NotFoundException exception)
{
    public string Code { get; } = exception.Error.Code;

    public string Message { get; } = exception.Error.Description;
}

