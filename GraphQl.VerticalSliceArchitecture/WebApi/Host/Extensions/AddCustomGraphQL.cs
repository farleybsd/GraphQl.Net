using Domain.Heroes;
using Domain.Teams;
using WebApi.Common.GraphQL.Scalars;

namespace WebApi.Host.Extensions;

public static class GraphQlExt
{
    public static void AddCustomGraphQL(this IHostApplicationBuilder builder)
    {
        //builder.Services.AddWebApiDataLoaders();

        builder
            .AddGraphQL()

            // Código-fonte gerado a partir de cada [QueryType], [MutationType], [SubscriptionType],
            // [ObjectType<T>] e [DataLoader] neste assembly. Um novo segmento integra-se ao esquema
            // simplesmente por existir; não há uma lista central que precise ser editada.
            .AddWebApiTypes()

            // Converte os parâmetros de um resolver em um tipo Input e seu valor de retorno em um tipo Payload,
            // e inclui no referido payload os erros declarados com [Error<T>].
            .AddMutationConventions()

            // Middleware de paginação, filtragem e ordenação para consultas de listagem. As listas de permissão (allow-lists)
            // são específicas para cada funcionalidade: veja HeroFilterType e TeamFilterType.
            .AddFiltering()
            .AddSorting()
            .ModifyPagingOptions(options =>
            {
                options.DefaultPageSize = 10;
                options.MaxPageSize = 50;
                options.IncludeTotalCount = true;
            })

            // TODO: um provedor em memória restringe as assinaturas a um único processo. Substitua-o por Redis ou
            // Azure Service Bus antes de executar mais de uma instância.
            .AddInMemorySubscriptions()

            // Cada resolver que declara um parâmetro ApplicationDbContext obtém sua própria instância,
            // o que torna segura a resolução paralela de campos. Consulte Common/Persistence
            .RegisterDbContextFactory<ApplicationDbContext>()

            // Sem um vínculo explícito, o HotChocolate infere um tipo de objeto a partir da struct Vogen,
            // e a construção do esquema falha devido à duplicidade de nomes.
            .BindRuntimeType<HeroId, HeroIdType>()
            .BindRuntimeType<TeamId, TeamIdType>()
            .BindRuntimeType<MissionId, MissionIdType>();
    }
}
