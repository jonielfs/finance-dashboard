# Evidências locais de aplicação — 30/12/2026

Escopo: Linux, Node 24.22.2, PostgreSQL 17 Alpine descartável, Chromium headless.
Nenhuma conexão com banco de produção, volume existente ou serviços de hospedagem.
A referência é o HEAD original em diretório temporário, com apenas o listen
substituído por exportação do app na cópia para usar porta efêmera.

## Regressão

- [Contratos HTTP](../../../../backend/test/http.test.ts): 20 operações, dois titulares, credenciais, limites, cookies, erros e mutações. Núcleo executado na referência, na API ESM com Prisma 6, após cada atualização de Express, Helmet e dotenv e com Prisma 7. Comparação adicional das respostas e headers de GET / com origens permitida e recusada, exceto Date. Variáveis externas prevaleceram sobre .env sintético. Logs novos de acesso inspecionados sem corpo, query ou credenciais.
- [Unidade da API](../../../../backend/test/unit.test.ts): centavos, UTC, ano, ordem de status e compromissos fora da janela. [UI](../../../../frontend/test/unit.test.tsx): indicadores, média, fim do mês, hover, concorrência, 401, espera de 30 segundos e limpeza. Execuções em UTC e America/Sao_Paulo.
- [Jornada](../../../../frontend/test/journey.spec.ts): cadastro, login, cartão, compra, fatura, edição, filtros, cancelamento, meta, gráfico, saída. Referência repetida duas vezes; passaram também API antiga com UI nova e API nova com UI antiga. Capturas em 1280 e 390 px; na comparação móvel, mesmos valores, navegação e disposição. Versão final também verifica senha incorreta, cor do indicador, segunda sessão e saída local após 500.
- Instalação limpa fora do checkout sem .env, geração, compilação, checagem de tipos de testes/configurações, lint, formato, testes e audit. Em cópia isolada, build misto com allowJs e saída separada, erro de atribuição de null detectado (TS2322), start em porta efêmera e reinício após alteração com dev. [CI](../../../../.github/workflows/quality.yml) configurado, sem execução remota nesta sessão.
- Banco novo: diff entre catálogo e schema vazio de diferenças, sem repetir SQL histórico. [Ensaio](../../../../backend/test/legacy.sh) em base sintética separada: nenhuma coluna, somente purchaseDate, ambas com conflito e preenchimento repetido (1 e 0 linhas). Base corrente apenas com startMonth. FK CASCADE: 200, zero parcelas remanescentes. NO ACTION: 500, uma compra e três parcelas preservadas. Não deduzir a ação real em produção desses resultados.

## Custo observado

GET /dashboard/history em loopback, 5 aquecimentos e 50 chamadas sequenciais por processo, dois processos por versão alternados na mesma base. Um titular, um cartão, compra de 100 em três parcelas, uma fatura de 100 e meta 250. Mesmo JSON nas quatro rodadas. Contagem de SELECT por pg_stat_statements, RSS final do processo Node (inclui o cliente de teste).

| Versão | p95 (ms) | RSS (MiB) | SELECT por chamada |
|---|---|---|---|
| JS / Prisma 6 | 7,70 e 6,58 | 119,5 e 118,8 | 3 |
| TS / Prisma 7 | 7,08 e 7,63 | 143,5 e 128,9 | 3 |

Sem ganho conclusivo de latência. Reavaliar maior RSS em carga representativa e com limite real do host. JS minificado de referência: 548,08 kB (162,63 gzip); novo build limpo: entrada 248,41 kB (76,55 gzip) e gráfico 408,33 kB (114,29 gzip). Entrada menor, painel completo maior. Verificar carregamento a frio antes de promover.

## Bloqueios de liberação

1. Confirmar comandos, runtime, origens, fuso, consumidores, proxy, CA/TLS, PgBouncer e orçamento de conexões nos hosts. O teste local usa conexão direta e não prova esses pontos.
2. Executar [inventário](../../../../backend/database/inspect.sql) em sessão autorizada somente leitura. Confrontar o resultado com [produção](persistence.md), identificar escritores, validar precisão, nulos, FKs e restauração em clone. Exercitar clientes antigo e novo sobre esse clone, inclusive escrita, reconciliação e retorno. A alternância local de leituras não substitui esse teste.
3. Só então ensaiar reversão em homologação, revisar evidências e promover pela ordem do [runbook](../../../../README.md). Não executar automaticamente SQL antigo, reset ou alteração de FK.

## Ensaio local do backup public

SHA-256 conferido antes da restauração. PostgreSQL 17 descartável em loopback, sem proprietários/ACLs originais. Node 24, Prisma 6.19.3 do lock de 30ce62b e 7.10.1 do workspace. Ensaios avulsos, sem dados privados no repositório. Nenhuma chamada à produção.

1. Dois ensaios de cliente: comparar as seis tabelas ordenadas por id via ambos os clientes e, antes/depois, linhas completas serializadas no PostgreSQL. 122 linhas idênticas, cinco vínculos sem órfãos, zero compras com divergência de soma, quantidade ou numeração. Na segunda execução, 50 grupos de compras, parcelas e faturas por titular/mês/tipo com contagens e somas iguais. Sem datas nulas ou sub-ms no dump original. Próximos IDs acima dos máximos antes e depois. Avanços sintéticos User/Card/Invoice/Purchase/Installment/Goal: 1/1/1/3/3/3, incluindo tentativas rejeitadas; não retroceder sequências.
2. Escritas sintéticas cruzadas: leitura e exclusão pelo outro cliente, P2002 para meta duplicada e P2003 para cartão vinculado. CASCADE removeu as parcelas. Após trocar apenas no clone a FK de parcelas para NO ACTION, ambos retornaram P2003 e mantiveram pai e filha. Totais 1.234 persistiram 1.23 (numeric(10,2)); ambos leram .123789 como 123 ms e preservaram os microssegundos em atualização de status.
3. Clone independente sem DDL de aplicação: API antiga criou conta e cartão, nova usou JWT antigo para gravar fatura e compra parcelada, antiga retomou com JWT novo, leu ambas integralmente e editou fatura; nova releu a edição. Em seguida, somente na conta sintética, User.createdAt NULL provocou P2032 no Prisma 6 e login HTTP 500; Prisma 7 devolveu null e login 200 com a mesma senha válida. **Não há paridade nesse limite.**
4. Segunda execução, 30 amostras sequenciais por cliente, p50/p95 em ms: lote de seis leituras 6.x 4,63/6,71 e 7.x 4,97/8,09; atualização de fatura 6.x 1,83/2,70 e 7.x 3,23/3,71. Primeira execução: p95 das leituras 13,15 e 8,30; não extrapolar para o host. Auditorias npm completa e sem dev dos dois pacotes atuais: zero alertas. Reversão local não comprova homologação, proxy, pool ou TLS remoto.

### Reensaio de 5.3 — opção A

Após a divergência inicial, a [consulta de autenticação](../../../../backend/src/controllers/authController.ts) passou a rejeitar explicitamente a data nula. Em nova restauração descartável, a conta sintética com senha válida e data nula recebeu 500 nas duas APIs. JWT cruzado e reversão de escritas passaram novamente. Os [testes HTTP](../../../../backend/test/http.test.ts) com CASCADE e NO ACTION cobrem senha correta e incorreta, ausência de cookie e token, cadastro duplicado e preservação do nulo. A paridade é da API, não do retorno bruto do Prisma. Sem alteração de schema na aplicação.
