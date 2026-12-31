# Retomada — update-finance-dashboard-architecture

## Implantação e monitoramento inicial concluídos — 31/12/2026

### Decisão 7.2

Em 31/12/2026, o responsável escolheu a opção A e aceitou o risco residual de não ensaiar a reversão em homologação hospedada. Critério alternativo: [testes cruzados, métricas locais, restauração e troca de escritores em clone isolado](verification.md), complementados pela validação funcional em produção. Não houve rollback em produção. O ensaio local não comprova tempos de recuperação nem comportamento de proxy, TLS e sessões durante uma reversão hospedada. Em caso de incidente, consultar o [plano de retorno](../../../../README.md#-deploy); não sobrescrever a base ativa com o backup.

### Evidências da implantação

**5.2 encerrada com ressalvas aprovadas pelo responsável.** Testes locais e CI cobriram TLS, limites do pool e SIGTERM em PostgreSQL isolado. Produção usa Supavisor em modo transação, não PgBouncer dedicado. **Atualização posterior ao deploy da UI.** Responsável confirmou os parâmetros de limite e TLS, corrigiu o separador duplicado antes de pgbouncer e fez novo deploy no Render, confirmado na captura: cd9be0e, Environment updated, 45,8 s, sucesso. Não repetir. Responsável confirmou navegação autenticada sem problemas após a correção. Logs após a correção (31/12 UTC): Live às 21:12:33; HEAD e GET da raiz 200. Entre 21:12:55 e 21:12:57, três OPTIONS 204, GET /protected 200 (5 ms) e GET /dashboard/history 200 (1309 ms). Leitura autenticada com banco sem erro explícito de Prisma ou TLS. Sem medição direta de sessões por processo, validação independente de TLS ou observação de shutdown remoto. As demais rotas financeiras só aparecem na amostra anterior. Não há diferenças no backend entre 1387152 e cd9be0e.

**31/12/2026, 17:39 BRT — prevalece sobre os registros anteriores.** Responsável fez commit e push de cd9be0e em main, [Quality aprovado](https://github.com/jonielfs/finance-dashboard/actions/runs/53034154968). Frontend publicado manualmente na Vercel, Ready / Production / Current. Não repetir deploy da UI nem da API (Render inicialmente em 1387152, agora em cd9be0e). Painel indica Node 24.x, versão exata não impressa. Logs fornecidos: sem reutilizar cache, Ignored Build Step ignorado nesta execução, npm ci --include=dev (zero vulnerabilidades reportadas), frontend 2.0.0, tsc --noEmit aprovado, Vite 8.4.6 gerou dist (632 módulos), deployment concluído. Mesmo aviso npm de configuração desconhecida cache-dir três vezes, sem falha.

30/30: implementação concluída, mudança arquivada. Após a publicação, o responsável confirmou login, v2.0.0 no cabeçalho, carregamento do dashboard e sessão após F5. Na conferência visual dos dados e totais, não percebeu divergências. Não houve reconciliação exata em produção. Responsável confirmou Auto-Deploy do Render em After CI Checks Pass. Responsável confirmou a reativação da Vercel em Automatic, sem espera garantida pelo CI. Nenhum push de teste realizado. Arquivamento com sincronização autorizado e realizado em 31/12/2026.

**Render após a publicação da UI — 31/12/2026 UTC.** API 2.0.0 escutando na porta 10000 às 20:40:03. Amostra 20:42:49–20:44:34: 25 GET (200/304) e 19 OPTIONS (204), sem 4xx, 5xx ou erros explícitos de Prisma/conexão. Sessão, histórico, cartões, faturas, compras e meta consultados. Primeiro histórico em 1215 ms; demais históricos em 8–81 ms, sem causa determinada para a diferença. Sem POST de login, gravações ou métricas de pool na amostra. Não demonstra capacidade sob carga.

**Supabase, 31/12 — janelas distintas.** Resumo de 16:48–17:48 BRT: pico de 9 conexões, CPU média 2%, RAM média 49%. O responsável informou reset para 24 h nas capturas seguintes; não atribuir as 7 conexões à nova janela de memória. Sem série isolada dos clientes Supavisor; não comprova limite por processo.

**Memória, 16:53–17:53 BRT (60 min confirmados).** RAM e swap sem crescimento sustentado. Comprometimento exibido de 1,14 GB, pico breve por volta de 17:31 acima do limiar de aviso, abaixo do limite visível, seguido de retorno ao patamar anterior. O pico antecede a publicação da UI (~17:40) e sucede a da API (~17:11); causa indeterminada.

**Comparação de 24 h (30 a 31/12, 17:56 BRT).** Patamar de 1,14 GB já presente antes da API e da UI, sem aumento sustentado visível de RAM, swap ou comprometimento após a publicação. A escala diária não distingue o pico breve da janela de 60 min nem permite inferir recorrência. Observação pós-UI de cerca de 16 min. Sem indicação de reversão na amostra.

**Inventário 1.1 — encerrado com ressalva aprovada pelo responsável.** Responsável confirmou Render Free, sem [Shell ou SSH](https://render.com/docs/ssh), e ausência de TZ no painel. Testes locais em UTC e America/Sao_Paulo não comprovam o fuso remoto. Sem definição explícita de TZ no código da API; fuso efetivo do processo não verificado. Conferência direta adiada para manutenção futura, sem novo deploy para esse fim. Horários UTC dos logs não comprovam o fuso local do Node. Express configurado com trust proxy = 1; responsável confirmou a origem de produção da Vercel em CORS_ORIGINS com HTTPS, sem barra final nem caminho. Responsável confirmou VITE_API_URL apontando diretamente ao domínio padrão onrender.com, sem intermediário próprio. Isso não mede os saltos internos da plataforma.

## Histórico de preparação da Vercel

**31/12/2026, 20:33 UTC — prevalece sobre os itens 2 e 3 abaixo.** Variáveis de Production confirmadas pelo responsável. A Vercel cancelou o build de main em 1387152 pelo Ignored Build Step e indicou Node 26.x sobrepondo 24.x. Não republicar 1387152 nem 9dda0fd para a UI. Opção A: frontend local restrito a ^24.15.0, lock alinhado a 2.0.0 sem mudar dependências. Em cópia temporária com Node 24.22.2 passaram npm ci --include=dev, build, lint, tipos de ferramentas e 5/5 testes em cada fuso (UTC e America/Sao_Paulo). Aguardar autorização para commit e push do frontend. Confirmar Quality, novo SHA em Production, Node 24 e referência de retorno (aparente fd077b4) antes do deploy manual autorizado. Manter automações pausadas. API permanece em 1387152.

Este bloco e a implantação parcial abaixo prevalecem sobre as notas históricas. Mudança aberta, [26/30](tasks.md). Branch main, HEAD 1387152 na retomada; este relatório contém atualizações locais não commitadas. Usuário opera os painéis e solicita orientação passo a passo em português. Não fazer commit, push, deploy, mudanças em produção ou reativação de automações sem autorização explícita. Não solicitar segredos.

1. Não repetir o deploy da API. Render Auto-Deploy Off; Supavisor transação 6543, connection_limit=1, TLS verify-full com CA em Secret File informados. Backup public já restaurado e conferido; não restaurar sobre produção.
2. Vercel: domínio padrão, raiz frontend, Node 24.x, painel antes em Other, [vercel.json](../../../../frontend/vercel.json) fixa Vite e dist. Ignored Build Step = Don't build anything (exit 0). Confirmar em Production que VITE_API_URL aponta para a API Render sem barra final e VITE_APP_VERSION é 2.0.0. Aguardando print de Deployments sem segredos. Procurar 1387152; se ausente, 9dda0fd tem frontend idêntico (reconferir git diff antes de optar). Identificar o deployment Current para rollback; não republicar a versão antiga por engano.
3. Conferir destino Production e commit antes de orientar Redeploy manual sem usar o Ignored Build Step do projeto. Validar build, versão, login, refresh, dashboard, valores e logs antes de reativar automações. Pendentes 1.1, 5.2, 7.2 e 7.3; não equiparar produção a homologação. Rever evidências antes de arquivar.

## Implantação parcial — 31/12/2026, 20:11 UTC

O responsável publicou a API 2.0.0 no Render a partir de main, commit 1387152 ([Quality aprovado](https://github.com/jonielfs/finance-dashboard/actions/runs/53029952654)). Logs fornecidos: Node 24.22.2, npm ci --include=dev && npm run build, Prisma 7.10.1 e tsc, npm start, porta 10000, serviço Live. HEAD e GET / responderam 200; essas rotas não consultam o banco. Referência anterior no Render: fd077b4. Sem homologação separada. Interface anterior sem anormalidades percebidas pelo responsável. Logs 20:12:54–20:13:29 UTC: único 401 em GET /protected antes do login; login 200 (1629 ms), sessão 200 e depois 304, histórico 200 (94 ms), cartões, faturas, compras e meta 200 (4–14 ms), revalidações 304 e preflights 204. Nenhum 5xx na amostra. Evidência de leitura autenticada, não de escritas financeiras ou capacidade sob carga. UI nova ainda não publicada. 7.3 em andamento, sem conclusão das quatro pendências.

## Histórico anterior à implantação

> **26/30 — ensaio local concluído para 2.3, 2.4 e 5.3.** [Evidência](verification.md#ensaio-local-do-backup-public) e [decisões](persistence.md#decisão-após-ensaio-no-clone--23-e-24). Opção A verificada em clone: login com User.createdAt nulo retorna 500 em ambas as versões, sem preencher a data. Não promover. Restam 1.1, 5.2, 7.2 e 7.3. As notas abaixo são históricas.

> **Atualização local após 07f22ee — 22/30.** Tarefas 8.1–8.4 concluídas. A sexta migration foi documentada; a UI agora valida respostas com exemplos compartilhados; os cenários avulsos passaram à integração HTTP com relógio fixo e dois titulares; o log de acesso classifica falhas sem serializar exceções. Builds, tipos das ferramentas, lint, formato, unidade (3 API e 5 UI em UTC e America/Sao_Paulo), integração PostgreSQL 17 descartável com CASCADE e NO ACTION e jornada Chromium passaram. Próximas: 1.1 e 2.1. Sem acesso a produção. O restante deste relatório é o registro histórico anterior.

## Revisão pré-implantação — 31/12/2026

Backup existente: SHA-256 reconferido com sucesso. O responsável informou ausência de mudanças desde a exportação. Não houve nova consulta à origem. A restauração anterior permanece a referência; atualizar a cópia caso ocorram novas escritas.

- Completude: 26/30. Quatro pendências críticas para arquivamento: concluir inventário efetivo (1.1), validar Supavisor/TLS no ambiente alvo (5.2), ensaiar reversão em homologação ou decidir explicitamente a alternativa (7.2), autorizar e acompanhar implantação (7.3).
- Correção: 10/10 requisitos localizados, 27 cenários revisados com cobertura automatizada parcial. [Sessões](../../../../backend/src/controllers/authController.ts), [lançamentos e resumo](../../../../backend/src/controllers/), [persistência](persistence.md), [navegação](../../../../frontend/src/App.tsx) e [indicadores](../../../../frontend/src/utils/history.ts). Nesta rodada passaram 3 testes de API e 5 de UI; integração, clone e E2E conforme [evidência anterior](verification.md).
- Coerência: arquitetura e padrões locais mantidos; validação estrita e git diff --check passaram. Não verificados nesta revisão: serviços hospedados e CI remoto. Sem homologação disponível, não considerar a reversão local uma prova hospedada. Não arquivar nem promover automaticamente.

## Preparação local — 31/12/2026, a partir de c975154

Render: responsável confirmou branch main e cadastro do arquivo de CA. Quality #5 aprovado para 9dda0fd, antes do ajuste de pool. Reensaio local posterior: dez requisições por cenário, uma sessão TLS com connection_limit=1 e cinco sem parâmetro, respostas 200 e zero sessões após SIGTERM. Não comprova Supavisor remoto nem o certificado carregado no Render.

- **1.1:** Último runtime informado no Render: 24.14.1, abaixo do mínimo 24.15.0 dos dois manifests. Responsável confirmou cadastro de NODE_VERSION (alvo 24.22.2); confirmar versão efetiva no próximo build, sem presumir redeploy. Vercel 24.x não comprova a versão menor. Confirmar versões efetivas nos logs. [Configuração Vercel local](../../../../frontend/vercel.json) fixa Vite, instalação com dev, build e dist; não publicada.
- **5.2:** [teste de runtime](../../../../backend/test/runtime.test.ts) aprovado com Node 24.22.2 e PostgreSQL 17 direto. Sem CA confiável, rota de banco retornou 500; com confiança explícita, 200. Dez requisições concorrentes, cinco sessões TLS bloqueadas observadas, SIGTERM durante a espera, dez respostas 200, saída 0, nenhuma sessão residual e schema igual antes/depois. Incluído no workflow, aprovado na configuração original pelo Quality #5. Pendente Supavisor em ambiente equivalente.
- **7.2:** seguir o [roteiro de homologação e retorno](../../../../README.md#-deploy). Pendente ambiente separado para ensaio HTTPS, desempenho e reversão. Não enviar à master nem mudar serviços sem autorização.

## Inventário atualizado — 25/30; 1.1 aberta

- Render: Node 24.14.1 (padrão), raiz `backend`, build `npm install && npx prisma generate`. Falta compilar TypeScript para a versão 2.0.0. Alvo do [runbook](../../../../README.md): `npm ci --include=dev && npm run build`, depois `npm start`. Start atual informado: `npx prisma generate && node src/app.js` (entrada legada ausente na nova versão). O novo start executa `node dist/server.js`; coordenar a troca de build e start com a versão publicada. Auto-deploy do Render desabilitado pelo responsável (branch main confirmada). Cadastro de NODE_VERSION informado acima.
- A URL de runtime informada segue o padrão [Supavisor compartilhado em modo transação](https://supabase.com/docs/guides/database/connecting-to-postgres) (pooler.supabase.com:6543), não o modo sessão usado no backup. Em 5.2, testar o modo transação real, TLS e limites; não inferir PgBouncer dedicado. O código confia em um salto de proxy; confirmar topologia, TZ do processo e correspondência das origens CORS com a UI publicada.
- Vercel: Node 24.x, raiz frontend, preset Other, overrides desligados segundo as capturas. Na referência anterior não havia script vercel-build nem vercel.json versionado. O build esperado é npm run build, saída dist. O [padrão de Other](https://vercel.com/docs/deployments/configure-a-build) pode servir public (somente SVGs). Conferir o último deploy bem-sucedido, comando e diretório efetivos antes de ajustar. Confirmar destino de VITE_API_URL sem coletar URLs ou credenciais. Domínio padrão vercel.app. Pausa confirmada pelo responsável e captura: Ignored Build Step = Don’t build anything (exit 0). Confirmar branch de produção nos dois serviços antes da integração. Após validar a API, restaurar a configuração e publicar o commit revisado da UI manualmente.
- Supabase Free: [catálogo recebido e decisões por objeto](persistence.md). PostgreSQL 17.6 UTC, cinco FKs compatíveis. Pendências: histórico não localizado, precisão temporal, User.createdAt anulável, papel efetivo sob RLS e sequências.
- Backup lógico do schema public via [script](../../../../backend/database/backup-public.sh): responsável confirmou exportação, SHA-256 OK e restauração em PostgreSQL 17 isolado. User 1, CreditCard 3, Purchase 11, Installment 66, Invoice 40, Goal 1. Não comprova papéis, permissões ou igualdade com a origem. Origem e clone: contagens iguais nas seis tabelas. Origem sem datas nulas ou submilissegundo. Único escritor informado: backend Render. Ver [matriz](persistence.md). Reconciliação e reversão no clone concluídas em 2.3. Promoção continua bloqueada.

## Verificação anterior

**30/12/2026 · spec-driven · aberta, sem implantação ou arquivamento.**
Último código verificado: `617c761` (2.0.0); referência anterior: `30ce62b` (1.1.3).
A implementação passou nas verificações locais. **Não há evidência de equivalência com produção.**
Comece pelas tarefas 8.1–8.4 de [tasks.md](tasks.md). Este relatório registra a última verificação; não é uma nova execução.

## Resultado de /opsx:verify

| Dimensão | Resultado na data da verificação |
|---|---|
| Completude | 18/26 tarefas concluídas. Oito pendências críticas para encerrar a mudança, não oito falhas de código. |
| Correção | Implementação localizada para 10/10 requisitos; 27 cenários examinados, cobertura automatizada parcial. |
| Coerência | Arquitetura atendida com quatro ressalvas detalhadas abaixo. |
| Validação | OpenSpec estrito válido; nenhuma falha nos testes executados. Isso não valida os ambientes hospedados. |

Após registrar as quatro ressalvas como tarefas abertas, o acompanhamento passa a **18/30, com 12 pendentes**. Nenhuma tarefa concluída foi desmarcada. A validação de precisão e nulos permanece em 2.4 e 5.3, sem tarefa duplicada.

## Implementação e decisões

- Dois pacotes independentes, Node 24 LTS, TypeScript 6.0.3 strict, sem JS/JSX autoral. Express 5.3 em ESM/NodeNext, montagem do app separada do servidor, erros por operação e logs JSON. Mantidos os 20 contratos HTTP, bcrypt, JWT, precedência do cookie sobre Authorization e limites de acesso como referência de compatibilidade.
- Prisma CLI, cliente e adaptador PostgreSQL 7.10.1 alinhados; geração explícita antes do build, pool de até cinco conexões por processo. Sem DDL no start. Não atualizar a CLI isoladamente para 8. Ver [matriz e overrides transitivos](dependencies.md) e [configuração](../../../../backend/prisma.config.ts).
- React/DOM 19.3.1, Vite e Recharts 3.11.3; estado local, carregamento do gráfico sob demanda, indicadores puros e contador de requisições. Sem novo roteador ou store. Preservar diferenças entre média por fatura, série mensal e média móvel da UI. Não corrigir regras financeiras incidentalmente.
- Referências: [proposta](proposal.md), [design](design.md), [sessão](specs/session-access/spec.md), [compras e faturas](specs/card-ledger/spec.md), [resumo](specs/financial-overview/spec.md), [navegação](specs/dashboard-navigation/spec.md).

### Correção já aplicada ao banco local

GET /purchases falhava porque o banco das cinco migrations originais possuía apenas purchaseDate, enquanto a API ordena por startMonth. A [sexta migration](../../../../backend/prisma/migrations/20261230170000_align_purchase_start_month/migration.sql) foi aplicada **somente no Compose local** após confirmar zero compras. Status atualizado, diff sem diferenças e consulta Prisma bem-sucedida. O DDL informado de produção já exibe startMonth, mas não confirma o histórico.

A migration renomeia a coluna antiga somente em tabela vazia. Com apenas startMonth obrigatório do tipo timestamp sem fuso, não modifica a estrutura, mas adquire bloqueio exclusivo. Recusa legado populado, ambas as colunas, nenhuma ou tipo/nulabilidade incompatíveis. Não valida precisão nem outras tabelas. Não reaplicar para testar em produção. Não editar migrations publicadas.

## Evidências de testes

Última verificação em cópia limpa do commit, sem usar o volume local ou o banco remoto:

| Verificação | Resultado |
|---|---|
| Instalação, build, tipos de aplicação e ferramentas, lint, formato | Passaram nos dois pacotes. Auditorias npm completa e sem dev: zero alertas na execução. |
| [Unidade API](../../../../backend/test/unit.test.ts) e [UI](../../../../frontend/test/unit.test.tsx) | 2 e 4 testes respectivamente, aprovados em UTC e America/Sao_Paulo. Incluem centavos, virada anual, status, média móvel, concorrência e espera de 30 s. |
| [Integração HTTP](../../../../backend/test/http.test.ts) e [legado](../../../../backend/test/legacy.sh) | PostgreSQL 17 descartável: seis migrations, diff limpo, dois titulares, limites, cookies e operações financeiras. CASCADE: 200 e parcelas removidas; NO ACTION: 500, compra e três parcelas preservadas. |
| [Jornada Chromium](../../../../frontend/test/journey.spec.ts) | Passou: cadastro, senha incorreta, login, cartão, compra, edição de fatura, filtros, cancelamento, meta, gráfico, saída e nova sessão. |
| Verificações avulsas, ainda não permanentes | Passaram resumo no dia 10, comparação com meta, histórico e sugestão com parcela paga usando relógio fixo e persistência simulada; JWT expirado retornou 401 textual em seis rotas locais. |

Na implementação anterior também passaram as combinações API antiga/UI nova e API nova/UI antiga. Ver [evidências e metodologia](verification.md). O ensaio local não substitui homologação nem comprova execução remota do [CI](../../../../.github/workflows/quality.yml).

## Ressalvas de prioridade alta — correções locais

| ID | Arquivos e problema | Critério de aceitação |
|---|---|---|
| 8.1 | [design.md](design.md) e [persistence.md](persistence.md) descrevem as cinco migrations sem incorporar a sexta. | Distinguir diagnóstico histórico, solução em base vazia e bloqueios para legado; alinhar ao [procedimento atual](../../../../backend/database/README.md) sem declarar PRD validada. |
| 8.2 | [api.ts](../../../../frontend/src/services/api.ts) devolve JSON de sucesso sem verificar os [DTOs](../../../../frontend/src/contracts.ts). | Validar respostas consumidas antes de atualizar o estado. Compartilhar exemplos sanitizados entre as duas suítes; cobrir payload válido, inválido, meta nula, erros não JSON e 401, sem alterar o contrato HTTP. |
| 8.3 | [Testes HTTP](../../../../backend/test/http.test.ts), [unitários](../../../../backend/test/unit.test.ts), [jornada](../../../../frontend/test/journey.spec.ts) e [resumo](../../../../backend/src/controllers/dashboardController.ts). | Versionar os testes avulsos: faturas 100+200 no dia 10 → total 300, diária 30, média 150; sem meta, comparação nula; meta 250 → diferença 50 e 13 pontos de 250. Cobrir JWT expirado, ordenação e remoção com múltiplos registros, preservando os demais e o isolamento por titular. |
| 8.4 | [http.ts](../../../../backend/src/http.ts) registra status, mas não classifica a causa interna. | Associar falhas ao mesmo ID de requisição e usar códigos seguros conhecidos ou classificação genérica. Testar falha Prisma e desconhecida sem revelar SQL, mensagens brutas, URL, credenciais, tokens ou dados financeiros nos logs; manter respostas públicas. |

## Pendências críticas — critérios para encerrar

| Tarefa | Evidência ainda necessária |
|---|---|
| 1.1 | Confirmar Node 24, comandos reais de build/start, origens, proxy, fuso e modo de conexão no Render/Vercel. Comparar com [README](../../../../README.md) e [configuração da API](../../../../backend/src/config.ts), sem copiar segredos. |
| 2.1 | Inventário por ambiente comparado com as seis migrations, SQL 001/002 e modelo. Identificar escritores e demonstrar restauração de backup em clone isolado. |
| 2.3 | Reconciliar por titular/mês IDs, contagens, totais exatos, parcelas, datas, status, órfãos e sequências; comprovar retorno ao escritor anterior sem perda. |
| 2.4 | Registrar decisão por objeto em [persistence.md](persistence.md), inclusive cinco FKs, nulos, precisão e histórico. Confirmar comportamento de exclusão em clone e bloquear divergência não aprovada. |
| 5.2 | Configuração e geração implementadas; provar [pool](../../../../backend/src/prisma.ts), TLS com CA válida, PgBouncer, limites por réplica, inicialização sem DDL e [encerramento](../../../../backend/src/server.ts) no ambiente equivalente. |
| 5.3 | Comparar clientes 6/7 em clone: leituras, escritas, rejeições, precisão e latência. Incluir três casas decimais, microssegundos e createdAt nulo quando aceitos pela origem. Repetir auditorias e demonstrar rollback. |
| 7.2 | Runbook e testes cruzados locais existem. Ensaiar reversão em homologação, medir memória, latência e carregamento a frio com volume realista. |
| 7.3 | Somente após revisão das evidências e autorização de implantação: promover API antes da UI; monitorar 401/5xx, pool, tempos e valores. Registrar resultado ou reversão. |

## Supabase — procedimento pendente, somente leitura

1. Confirmar projeto, ambiente e papel autorizado com visibilidade do catálogo. Usar SQL Editor do projeto correto ou conexão administrativa de leitura apropriada, sem presumir que a URL de runtime via pool serve para isso. Não registrar credenciais.
2. Executar integralmente [inspect.sql](../../../../backend/database/inspect.sql), de BEGIN READ ONLY a COMMIT. Capturar **todos** os resultados; se o editor mostrar só o último, usar cliente que preserve todos os conjuntos. Não executar o DDL fornecido, SQL 001/002, reset, db push ou migrate deploy em PRD.
3. Registrar data, versão, TimeZone, presença de _prisma_migrations, colunas/defaults, restrições e validação, índices, triggers e políticas. Confrontar com [schema.prisma](../../../../backend/prisma/schema.prisma), [migrations](../../../../backend/prisma/migrations/) e [estado das colunas](../../../../backend/database/purchase-state.sql). Ausência de visibilidade não comprova ausência do objeto.
4. Conferir Purchase.startMonth, nulabilidade de User.createdAt, numeric(10,2) de Invoice/Purchase/Goal, Float de Installment, precisão dos cinco timestamps e ações ON UPDATE/DELETE das cinco FKs. A API exclui apenas o pai em [purchaseController.ts](../../../../backend/src/controllers/purchaseController.ts); não ativar cascata por inferência.
5. O script não valida linhas, checksums, privilégios efetivos ou posição das sequências. Complementar o inventário autorizado e ensaiar dados limítrofes e mutações **somente em clone isolado**. Se o histórico estiver ausente ou incompleto, avaliar baseline separadamente. Não marcar migrations como aplicadas sem prova. Registrar apenas evidências sanitizadas e classificar diferenças como equivalentes, toleradas com teste ou impeditivas.

## Ordem de retomada e cuidados

1. Conferir HEAD, git status e `openspec instructions apply --change update-finance-dashboard-architecture --json`. Resolver 8.1–8.4 em lotes separados; não repetir a correção local já aplicada.
2. Repetir a [verificação local](../../../../README.md#verificação) e o [CI](../../../../.github/workflows/quality.yml) em ambiente isolado. Build da API antes de checar os testes da UI. Executar integração normal, variante restrict e E2E.
3. Confirmar 1.1 e 2.1; concluir 2.4, 2.3 e 5.2–5.3 antes de homologar. Não estreitar tipos, inventar datas, alterar status ou regras de cálculo. Não copiar dados pessoais para CI.
4. Em 7.2, comparar com a [referência local](verification.md): entrada JS menor, mas painel completo maior e RSS observado superior. Validar sessões por HTTPS e proxy preservando JWT_SECRET. Guardar builds, locks e configuração anteriores.
5. Repetir `/opsx:verify update-finance-dashboard-architecture` antes da promoção. Se autorizada, executar 7.3. Em divergência financeira, falha de sessão ou regressão, interromper e voltar UI e API compatíveis, reconciliando escritas recentes sem sobrescrever a base ativa. Revalidar pendências antes de considerar arquivamento.
