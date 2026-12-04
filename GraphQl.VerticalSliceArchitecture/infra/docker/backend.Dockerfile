# syntax=docker/dockerfile:1
#
# Um Dockerfile, quatro imagens (selecionadas pelo `target` no docker-compose):
#   webapi      -> API GraphQL (Hot Chocolate)
#   restapi     -> API REST que consome a webapi via HTTP
#   migrations  -> bundle do EF Core que aplica as migrations e termina
#   seeder      -> popula o banco com dados de exemplo (Bogus) e termina
#
# Contexto de build: raiz da solução (GraphQl.VerticalSliceArchitecture/).

ARG DOTNET_VERSION=10.0

# ---------- restore (camada cacheada enquanto os .csproj não mudam) ----------
FROM mcr.microsoft.com/dotnet/sdk:${DOTNET_VERSION} AS restore
WORKDIR /src

COPY .editorconfig Directory.Packages.props ./
COPY Domain/Domain.csproj Domain/
COPY ServiceDefaults/ServiceDefaults.csproj ServiceDefaults/
COPY WebApi/WebApi.csproj WebApi/
COPY tools/Seeder/Seeder.csproj tools/Seeder/
COPY RestApi/RestApi.csproj RestApi/

RUN dotnet restore tools/Seeder/Seeder.csproj && dotnet restore RestApi/RestApi.csproj

COPY Domain/ Domain/
COPY ServiceDefaults/ ServiceDefaults/
COPY WebApi/ WebApi/
COPY tools/Seeder/ tools/Seeder/
COPY RestApi/ RestApi/

# ---------- publish da API ----------
FROM restore AS publish-webapi
RUN dotnet publish WebApi/WebApi.csproj -c Release --no-restore -o /out/webapi /p:UseAppHost=false

# ---------- publish da API REST ----------
FROM restore AS publish-restapi
RUN dotnet publish RestApi/RestApi.csproj -c Release --no-restore -o /out/restapi /p:UseAppHost=false

# ---------- publish do Seeder ----------
FROM restore AS publish-seeder
RUN dotnet publish tools/Seeder/Seeder.csproj -c Release --no-restore -o /out/seeder /p:UseAppHost=false

# ---------- bundle de migrations (mesmo artefato que o AppHost gera com PublishAsMigrationBundle) ----------
FROM restore AS build-migrations
ARG EF_TOOL_VERSION=10.0.15
ENV PATH="${PATH}:/root/.dotnet/tools"
RUN dotnet tool install --global dotnet-ef --version ${EF_TOOL_VERSION}
RUN dotnet ef migrations bundle \
      --project WebApi/WebApi.csproj \
      --startup-project WebApi/WebApi.csproj \
      --configuration Release \
      --output /out/efbundle \
      --force

# ================= imagens finais =================

FROM mcr.microsoft.com/dotnet/aspnet:${DOTNET_VERSION} AS webapi
WORKDIR /app
COPY --from=publish-webapi /out/webapi .
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080
USER $APP_UID
ENTRYPOINT ["dotnet", "WebApi.dll"]

FROM mcr.microsoft.com/dotnet/aspnet:${DOTNET_VERSION} AS restapi
WORKDIR /app
COPY --from=publish-restapi /out/restapi .
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080
USER $APP_UID
ENTRYPOINT ["dotnet", "RestApi.dll"]

FROM mcr.microsoft.com/dotnet/aspnet:${DOTNET_VERSION} AS migrations
WORKDIR /app
COPY --from=build-migrations /out/efbundle .
USER $APP_UID
# A connection string vem da variável ConnectionStrings__AppDb (ver docker-compose.yml).
ENTRYPOINT ["sh", "-c", "./efbundle --connection \"$ConnectionStrings__AppDb\""]

FROM mcr.microsoft.com/dotnet/aspnet:${DOTNET_VERSION} AS seeder
WORKDIR /app
COPY --from=publish-seeder /out/seeder .
USER $APP_UID
ENTRYPOINT ["dotnet", "Seeder.dll"]
