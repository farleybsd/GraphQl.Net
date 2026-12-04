namespace WebApi.Common.GraphQL.Erros;


/// <summary>A solicitação está bem formada, mas o estado do agregado não a permite.</summary>
public sealed class ConflictError(ConflictException exception)
{
    public string Code { get; } = exception.Error.Code;
    public string Message { get; } = exception.Error.Description;
}
