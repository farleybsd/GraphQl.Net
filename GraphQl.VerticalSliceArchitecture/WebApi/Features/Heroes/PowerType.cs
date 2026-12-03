using Domain.Heroes;

namespace WebApi.Features.Heroes
{
    //define como o objeto Power (o poder de um herói) aparece no schema GraphQL.
    /// <summary>A estrutura GraphQL do objeto de valor <see cref="Power"/>.</summary>
    [ObjectType<Power>]
    public static partial class PowerType
    {
        static partial void Configure(IObjectTypeDescriptor<Power> descriptor)
        {
            descriptor.BindFieldsExplicitly();

            descriptor.Field(p => p.Name);
            descriptor.Field(p => p.PowerLevel);
        }
    }

}
