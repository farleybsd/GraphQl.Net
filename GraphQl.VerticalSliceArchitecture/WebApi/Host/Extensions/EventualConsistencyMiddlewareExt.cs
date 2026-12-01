using WebApi.Common.Middleware;

namespace WebApi.Host.Extensions;
/// <summary>
/// Ativa o EventualConsistencyMiddleware, que processa os eventos de domínio
/// depois que a resposta já foi enviada ao usuário.
/// </summary>
public static class EventualConsistencyMiddlewareExt
{
    public static IApplicationBuilder UseEventualConsistencyMiddleware(this IApplicationBuilder app)
    {
        app.UseMiddleware<EventualConsistencyMiddleware>();
        return app;
    }
}
