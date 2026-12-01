using HotChocolate.Features;
using HotChocolate.Language;
using HotChocolate.Text.Json;
using System.Text.Json;

namespace WebApi.Common.GraphQL.Scalars;

/// <summary>
/// Base para um escalar GraphQL baseado em um objeto de valor (value object) do Vogen que encapsula um <see cref="Guid"/>.
/// </summary>
/// <remarks>
/// Utilizar um escalar distinto para cada identificador — em vez de usar <c>UUID</c> para tudo — constitui a parte, no nível do esquema, da implementação de IDs fortemente tipados: um cliente não pode passar um <c>TeamId</c> onde deveria estar um <c>HeroId</c>, e esse erro é detectado durante a validação da consulta.
/// <para>
/// O Vogen gera <c>From</c> e <c>Value</c> como membros da struct, e não como parte de uma interface; por isso, as duas conversões permanecem abstratas aqui, cabendo a cada escalar derivado implementá-las.
/// </para>
/// </remarks>
public abstract class VogenGuidIdType<TId>(string name) : ScalarType<TId, StringValueNode>(name)
    where TId : struct
{
    protected abstract TId FromGuid(Guid value);

    protected abstract Guid ToGuid(TId value);

    protected override TId OnCoerceInputLiteral(StringValueNode valueLiteral)
    {
        if (!Guid.TryParse(valueLiteral.Value, out var value))
            throw new LeafCoercionException($"The specified value is not a valid {Name}.", this);

        return FromGuid(value);
    }

    protected override TId OnCoerceInputValue(JsonElement inputValue, IFeatureProvider context)
    {
        if (inputValue.ValueKind is not JsonValueKind.String || !Guid.TryParse(inputValue.GetString(), out var value))
            throw new LeafCoercionException($"The specified value is not a valid {Name}.", this);

        return FromGuid(value);
    }

    protected override void OnCoerceOutputValue(TId runtimeValue, ResultElement resultValue) =>
        resultValue.SetStringValue(ToGuid(runtimeValue).ToString("D"));

    protected override StringValueNode OnValueToLiteral(TId runtimeValue) =>
        new(ToGuid(runtimeValue).ToString("D"));
}

