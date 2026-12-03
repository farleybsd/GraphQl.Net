namespace WebApi.Features.Heroes.UpdateHero;

public static class ValidationRules
{
    /// <summary>
    /// Falha quando um identificador fortemente tipado não está inicializado ou encapsula um <see cref="Guid"/> vazio.
    /// </summary>
    /// <remarks>
    /// A regra <c>NotEmpty</c> do FluentValidation realiza a comparação com <c>default(TId)</c>. Um identificador criado a partir de
    /// <c>Guid.Empty</c> não se enquadra nisso — trata-se de um objeto de valor (value object) inicializado que contém um
    /// valor sem significado; portanto, a validação seria aprovada. A verificação de não inicialização deve ocorrer primeiro,
    /// pois tentar acessar a propriedade <c>Value</c> em uma instância padrão (default) resulta em uma exceção.
    /// </remarks>
    public static IRuleBuilderOptions<T, TId> NotEmptyId<T, TId>(
        this IRuleBuilder<T, TId> ruleBuilder,
        Func<TId, Guid> value)
        where TId : struct
    {
        ThrowIfNull(value);

        return ruleBuilder
            .Must(id => !EqualityComparer<TId>.Default.Equals(id, default) && value(id) != Guid.Empty)
            .WithMessage("'{PropertyName}' must not be empty.");
    }
}
