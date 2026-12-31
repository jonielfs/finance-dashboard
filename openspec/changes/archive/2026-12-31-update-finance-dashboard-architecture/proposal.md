# Modernização do Finance Dashboard

## Why

Na versão 1.1.3, cálculos distintos no navegador e na API, duas trilhas de criação do banco e ausência de testes tornam arriscada uma atualização conjunta. Precisamos poder trocar compilador, runtime e acesso aos dados sem mudar o resultado financeiro nem interromper sessões.

## What Changes

- Registrar pela primeira vez os contratos existentes em especificações e testes diferenciais.
- Migrar ambos os pacotes para TypeScript estrito por fatias, mantendo Express, Prisma, PostgreSQL, React, Vite e Recharts.
- Atualizar versões em lotes compatíveis; separar conversão de módulos, driver e infraestrutura.
- Validar entradas nas fronteiras, centralizar erros por contrato e tornar falhas diagnosticáveis sem registrar segredos.
- Exigir evidência de equivalência de dados, interface e implantação antes de promover cada lote.

### Fora do escopo
Redesign, novas regras financeiras, alteração de autenticação pública, DDL destrutivo ou execução antes da aprovação.

## Capabilities

### New Capabilities
Novas no catálogo, não novas para o usuário:
- `session-access`: cadastro, sessão e isolamento.
- `card-ledger`: cartões, compras, parcelas e faturas.
- `financial-overview`: meta, indicadores e histórico.
- `dashboard-navigation`: interação, carregamento e recuperação de sessão.

### Modified Capabilities

Nenhuma especificação anterior.

## Impact

Dois builds e lockfiles, 20 operações HTTP, seis modelos, Compose, Vercel, Render e Supabase. Nenhuma quebra pública planejada. Ver [decisões e riscos](design.md), [matriz](dependencies.md) e [execução](tasks.md).

### Condição para implantação

O [confronto com o DDL informado](persistence.md) indica que produção já usa startMonth, mas não comprova igualdade com o Prisma. Antes de trocar o cliente, verificar ações de chaves estrangeiras, nulabilidade e precisão. Não executar o DDL recebido nem reaplicar a instalação inicial.
