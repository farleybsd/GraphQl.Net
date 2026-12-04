using Domain.Teams;

namespace WebApi.Features.Teams;

[ObjectType<Mission>]
public static partial class MissionType
{
    static partial void Configure(IObjectTypeDescriptor<Mission> descriptor)
    {
        descriptor.BindFieldsExplicitly();

        descriptor.Field(m => m.Id);
        descriptor.Field(m => m.Description);
        descriptor.Field(m => m.Status);
        descriptor.Field(m => m.CreatedAt);
        descriptor.Field(m => m.UpdatedAt);
    }
}
