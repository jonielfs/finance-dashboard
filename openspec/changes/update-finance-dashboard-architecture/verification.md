# Evidências locais de aplicação — 30/12/2026

Escopo: Linux, Node 24.22.2, PostgreSQL 17 Alpine descartável, Chromium headless.
Nenhuma conexão com banco de produção, volume existente ou serviços de hospedagem.
A referência é o HEAD original em diretório temporário, com apenas o listen
substituído por exportação do app na cópia para usar porta efêmera.

## Regressão

- [Contratos HTTP](../../../backend/test/http.test.ts): 20 operações, dois titulares, credenciais, limites, cookies, erros e mutações. Núcleo executado na referência, na API ESM com Prisma 6, após cada atualização de Express, Helmet e dotenv e com Prisma 7. Comparação adicional das respostas e headers de GET / com origens permitida e recusada, exceto Date. Variáveis externas prevaleceram sobre .env sintético. Logs novos de acesso inspecionados sem corpo, query ou credenciais.
- [Unidade da API](../../../backend/test/unit.test.ts): centavos, UTC, ano, ordem de status e compromissos fora da janela. [UI](../../../frontend/test/unit.test.tsx): indicadores, média, fim do mês, hover, concorrência, 401, espera de 30 segundos e limpeza. Execuções em UTC e America/Sao_Paulo.
- [Jornada](../../../frontend/test/journey.spec.ts): cadastro, login, cartão, compra, fatura, edição, filtros, cancelamento, meta, gráfico, saída. Referência repetida duas vezes; passaram também API antiga com UI nova e API nova com UI antiga. Capturas em 1280 e 390 px; na comparação móvel, mesmos valores, navegação e disposição. Versão final também verifica senha incorreta, cor do indicador, segunda sessão e saída local após 500.
- Instalação limpa fora do checkout sem .env, geração, compilação, checagem de tipos de testes/configurações, lint, formato, testes e audit. Em cópia isolada, build misto com allowJs e saída separada, erro de atribuição de null detectado (TS2322), start em porta efêmera e reinício após alteração com dev. [CI](../../../.github/workflows/quality.yml) configurado, sem execução remota nesta sessão.
- Banco novo: diff entre catálogo e schema vazio de diferenças, sem repetir SQL histórico. [Ensaio](../../../backend/test/legacy.sh) em base sintética separada: nenhuma coluna, somente purchaseDate, ambas com conflito e preenchimento repetido (1 e 0 linhas). Base corrente apenas com startMonth. FK CASCADE: 200, zero parcelas remanescentes. NO ACTION: 500, uma compra e três parcelas preservadas. Não deduzir a ação real em produção desses resultados.

## Custo observado

GET /dashboard/history em loopback, 5 aquecimentos e 50 chamadas sequenciais por processo, dois processos por versão alternados na mesma base. Um titular, um cartão, compra de 100 em três parcelas, uma fatura de 100 e meta 250. Mesmo JSON nas quatro rodadas. Contagem de SELECT por pg_stat_statements, RSS final do processo Node (inclui o cliente de teste).

| Versão | p95 (ms) | RSS (MiB) | SELECT por chamada |
|---|---|---|---|
| JS / Prisma 6 | 7,70 e 6,58 | 119,5 e 118,8 | 3 |
| TS / Prisma 7 | 7,08 e 7,63 | 143,5 e 128,9 | 3 |

Sem ganho conclusivo de latência. Reavaliar maior RSS em carga representativa e com limite real do host. JS minificado de referência: 548,08 kB (162,63 gzip); novo build limpo: entrada 248,41 kB (76,55 gzip) e gráfico 408,33 kB (114,29 gzip). Entrada menor, painel completo maior. Verificar carregamento a frio antes de promover.

## Bloqueios de liberação

1. Confirmar comandos, runtime, origens, fuso, consumidores, proxy, CA/TLS, PgBouncer e orçamento de conexões nos hosts. O teste local usa conexão direta e não prova esses pontos.
2. Executar [inventário](../../../backend/database/inspect.sql) em sessão autorizada somente leitura. Confrontar o resultado com [produção](persistence.md), identificar escritores, validar precisão, nulos, FKs e restauração em clone. Exercitar clientes antigo e novo sobre esse clone, inclusive escrita, reconciliação e retorno. A alternância local de leituras não substitui esse teste.
3. Só então ensaiar reversão em homologação, revisar evidências e promover pela ordem do [runbook](../../../README.md). Não executar automaticamente SQL antigo, reset ou alteração de FK.
