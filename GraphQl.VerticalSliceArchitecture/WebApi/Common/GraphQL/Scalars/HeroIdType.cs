using Domain.Heroes;

namespace WebApi.Common.GraphQL.Scalars;

// TODO: Novos IDs fortemente tipados precisam de um escalar aqui e de uma chamada `BindRuntimeType` em `GraphQlExt`.
public sealed class HeroIdType() : VogenGuidIdType<HeroId>("HeroId")
{
    protected override HeroId FromGuid(Guid value) => HeroId.From(value);

    protected override Guid ToGuid(HeroId value) => value.Value;
}

