import { PageCursor } from '../interfaces/connection';
import { GraphQLOperation } from '../interfaces/graphql-response';

/**
 * Monta operações cujo formato depende do estado da tela.
 *
 * Por que não passar tudo por variáveis? A análise de custo do Hot Chocolate (maxFieldCost = 1000)
 * é estática: com `where`/`order` em variáveis ela assume o pior caso para os filtros, e com
 * `first`/`last` em variáveis usa o `assumedSize` (50) — a query é rejeitada com HC0047.
 * Por isso tamanho da página, ordenação e enums entram como literais (sempre de valores conhecidos)
 * e apenas textos digitados pelo usuário e cursores continuam como variáveis.
 */
export class OperationBuilder {
  private readonly definitions: string[] = [];
  private readonly variables: Record<string, unknown> = {};

  /** Declara uma variável e devolve a referência `$name` para usar no documento. */
  variable(name: string, type: string, value: unknown): string {
    this.definitions.push(`$${name}: ${type}`);
    this.variables[name] = value;
    return `$${name}`;
  }

  build(operationName: string, body: (builder: this) => string): GraphQLOperation {
    // O corpo precisa rodar antes para registrar as variáveis.
    const selection = body(this);
    const definitions = this.definitions.length ? `(${this.definitions.join(', ')})` : '';
    return {
      operationName,
      query: `query ${operationName}${definitions} { ${selection} }`,
      variables: this.variables,
    };
  }
}

/** Argumentos de paginação Relay como literais (`first`/`last`) + cursores como variáveis. */
export function pagingArguments(builder: OperationBuilder, pageSize: number, cursor: PageCursor): string[] {
  const size = Math.max(1, Math.min(50, Math.trunc(pageSize)));

  if (cursor.before) {
    return [`last: ${size}`, `before: ${builder.variable('before', 'String', cursor.before)}`];
  }

  const args = [`first: ${size}`];
  if (cursor.after) {
    args.push(`after: ${builder.variable('after', 'String', cursor.after)}`);
  }
  return args;
}
