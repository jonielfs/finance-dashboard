# Evolução incremental da versão 1.1.3

## Context

Análise estática de fontes, manifests, locks, SQL e documentação; sem consultar banco, configurações privadas ou ambientes remotos. Não há suíte versionada: test da API falha por definição; UI oferece dev/build/lint/preview. Não há pipeline ou comandos de produção versionados para confirmar o que os hosts executam.

- backend/src/app.js CommonJS carrega dotenv, inicia HTTP ao importar (PORT ou 3001), aplica proxy de um salto, Helmet, CORS credenciado, JSON e cookies. routes distribui seis grupos; middlewares valida JWT e limita tentativas. controllers acumula HTTP, validação, consultas e serialização. prisma.js repete dotenv e cria cliente único. services contém apenas parcelamento e soma mensal.
- frontend/src/main.jsx inicia React; App.jsx concentra sessão, página, eventos globais, histórico, indicadores e apresentação. pages mantém estado local e efeitos por tela; components reúne Header, MetricCard, Skeleton e DashboardChart. utils/format centraliza BRL e datas. services/api.js usa VITE_API_URL, credentials include, contador request-change em finally e auth-expired; corpo não JSON vira {}, error tem precedência sobre fallback, message não é lido como error. Vite com plugin React, CSS global e ESLint só no frontend.
- Compose expõe Postgres 17 apenas em loopback 5432 com volume e healthcheck. README indica Vercel, Render e Supabase; backend/database/README distingue SQL em produção por PgBouncer. Ver [versões, alternativas e auditoria](dependencies.md).

## Goals / Non-Goals

Separar mudanças que podem ser revertidas independentemente. Critério: mesmo resultado para mesma entrada, titular, relógio, ordem e fuso, inclusive comportamentos surpreendentes. Não transformar uma inconsistência observada em nova regra nem usar refatoração para corrigir produto silenciosamente.

## Decisions

### Fronteiras e migração

1. Dois pacotes e builds independentes. Extrair montagem do Express de listen para testes em porta efêmera. routes → controller fino (validar, chamar, responder) → funções de negócio quando há cálculo ou orquestração → cliente Prisma único. CRUD simples acessa cliente diretamente; sem repositório genérico, container ou microserviços. Separar conversão Decimal/Date para JSON de cálculos puros. Preservar escrita aninhada de compra e parcelas.
2. [strict](https://www.typescriptlang.org/tsconfig/strict.html) desde o primeiro TS; allowJs temporário, checkJs gradual, sem emitir sobre src. Começar por formatadores, parcelamento e séries, depois fronteiras, consumidores e pontos de entrada. Tipar props, eventos, estados nulos, união de páginas e status, dados externos unknown com guardas; proibir any de escape. Backend inicialmente NodeNext em pacote CommonJS, target ES2022, outDir dist, noEmitOnError. Converter conjunto de imports/exports para ESM com extensões .js e type module em lote próprio antes do Prisma 7. Frontend ESNext/Bundler, DOM, react-jsx, isolatedModules, vite/client, noEmit; [Vite transpila sem checar tipos](https://vite.dev/guide/features), portanto tsc separado. Config Node separada para tooling. Encerrar sem JS/JSX autoral, incluindo configs e testes.
3. Manter useState/useEffect, extrair sessão, contador e histórico em hooks apenas ao separar App; limpar listeners e testar remontagem. Extrair funções de indicadores. Não adotar router, cache remoto ou store: mudariam recarga e refetch sem necessidade. Compartilhar exemplos JSON sanitizados entre testes de contrato no CI; DTOs locais pequenos verificados pelos mesmos exemplos, sem importar ORM no browser. Pacote compartilhado exigiria mudar raízes de build; reconsiderar geração se surgirem outros clientes.
4. Guardas específicas para body, params, query, env e payload verificado; sem biblioteca de schemas por ora. Reproduzir coerções Number, distinção entre zero e string, ordem e textos das validações. Não transformar 500 em 400 sem revisão. Express 5 encaminha rejeições; middleware final distingue erro esperado por operação, CORS 403 com message e fallback 500, mantendo 401 textual. Log JSON em stdout com id gerado, rota parametrizada, status, duração e código seguro; nunca corpo, query, URL do banco, cabeçalhos, hashes ou JWT. Sem transporte externo ou logger adicional.
5. Paridade de sessão: bcrypt custo 10, JWT_SECRET, cookie antes do segundo segmento de Authorization. Login usa COOKIE_SECURE, req.secure ou x-forwarded-proto; logout usa NODE_ENV. Login grava token também em localStorage mas fetch não o lê. Testar logout real com proxy e origens distintas. CORS_ORIGINS separadas por vírgulas, sem Origin permitido, prefixos localhost/127.0.0.1 amplos. Validar presença de REGISTER_KEY (ausência pode coincidir com campo omitido), JWT_SECRET e DATABASE_URL antes de promover. Propor separadamente restringir origens exatas, proteção CSRF com SameSite=None, remover cópia local e detail do 500 de login, harmonizar cookies e validar proxy real. Exigem revisão de clientes/configuração; não perpetuar dados sensíveis em fixtures.

### Regras que orientam os testes

Contratos por método e resultados nos [cenários](specs/). Datas JSON ISO, ids numéricos; compras e faturas convertem Decimal em número. startMonth YYYY-MM começa no primeiro dia local, omitido usa agora; geração usa ano/mês UTC e arredonda com toFixed(2), ajustando última parcela. Não trocar por divisão em centavos sem comparar. Fatura verifica duplicidade por intervalo local antes do dono (possível distinção 400/404), não há unique mensal nem garantia concorrente. Meta usa busca seguida de create/update com unique, sujeita a corrida.

Resumo usa mês local convertido em limites UTC, dia local e média por registro desde agora menos 12 meses sem teto. Histórico soma cartões por mês UTC; último status encontrado no mês sem orderBy decide compromissos de todos os cartões, inclusive fora da janela, não o paid individual. Não impor desempate: comparar ordens controladas e registrar ambiguidade. UI consome history, não o resumo; média móvel de três posições positivas dentro da janela de três, duas casas ou null. Último total positivo inclusive futuro determina valor e meta; ideal diário = max(meta − valor, 0) / max(dias do mês − dia, 1). Comparar cores, tooltip e valores no último dia.

## Risks / Trade-offs

- Sugestão, histórico e resumo carregam coleções inteiras; compras inclui todas as parcelas. Medir contagem SQL, memória, p95 de resposta e tamanho de bundle em mesma carga e volume, repetir para separar ruído. Só empurrar filtro mensal para SQL após provar limites UTC e soma equivalente; limitar histórico a 13 meses diretamente perderia compromissos. Sem índice novo sem plano de consulta em réplica.
- Testar JSON inválido, campos ausentes, status vazio, email duplicado, token expirado, chaves erradas e dois usuários em todas as mutações. Diferenças de segurança observáveis exigem decisão explícita, não snapshots de segredos. Rate limit em memória por processo não é global.
- Pool do adaptador pode esgotar Supabase: conferir endpoint de execução versus direto administrativo, limites por réplica, timeout, CA e validação TLS; não desativar verificação. Prisma 7: prisma.config.ts com env explícito e URL CLI, generator prisma-client com output explícito, imports gerados, PrismaPg, geração antes do build e fechamento controlado. Comparar tipos nativos e fuso. Não combinar com DDL.

## Migration Plan

### Dados e retorno

No modelo Prisma (não necessariamente em produção), User.email único → vários CreditCard e no máximo um Goal por userId. Cartão → Invoice e Purchase com exclusão restrita; Purchase → Installment em cascata. Totais e meta Decimal(10,2), parcela Float (quinta migration volta a DOUBLE PRECISION), paid padrão falso. Preservar hashes, sequências, timestamps, índices e FKs.

Ver [comparação por objeto e critérios de bloqueio](persistence.md). O DDL informado já apresenta apenas startMonth; os demais caminhos abaixo atendem instalações novas e legadas.

A [sexta migration](../../../../backend/prisma/migrations/20261230170000_align_purchase_start_month/migration.sql) completa a instalação nova. No Compose local, após confirmar zero compras, renomeou apenas purchaseDate para startMonth; status atualizado, diff limpo e consulta Prisma bem-sucedida. Com apenas startMonth timestamp sem fuso obrigatório, mantém a estrutura, mas toma bloqueio exclusivo. Recusa legado populado com purchaseDate, ambas as colunas, nenhuma ou definição incompatível. Seguir o [procedimento de inventário e transição](../../../../backend/database/README.md): não repetir o histórico em PRD. Catálogo, precisão, histórico e dados de produção continuam sem validação.

As cinco migrations históricas iniciam Purchase.purchaseDate obrigatória e não criam startMonth exigida pelo schema. SQL 002 preenche por date_trunc e **remove a origem**; não executar nem repetir. Não confiar em migrate deploy sozinho. Depois da aprovação:

1. Inventariar somente leitura por ambiente (catálogo, histórico, tipos, defaults, nulos, ambas as colunas, restrições). Backup consistente e restauração ensaiada em instância isolada com acesso restrito. Não copiar dados pessoais para CI. Sem drift: nenhuma escrita de migração.
2. Só purchaseDate com dados: ensaiar mudança aditiva versionada, sem editar histórico, incluir startMonth inicialmente anulável, preencher apenas ausentes por mês no fuso validado em lotes idempotentes. Preservar purchaseDate; se obrigatória, prever escrita compatível de ambas por versão ponte e sincronização para escritores antigos antes do corte. Não inferir dia original de um mês. Ambas presentes: comparar conflitos sem sobrescrever. Nenhuma ou sem semântica confirmada: bloquear corte. Só startMonth compatível: não recriar coluna antiga. Aplicar NOT NULL apenas após provar compatibilidade dos escritores e ausência de nulos. Qualquer alteração real requer revisão do SQL e janela.
3. Conferir antes/depois por titular e mês: contagens, ids, somas decimais, valores de cada parcela, ordens, datas, status, órfãos, hashes por comparação sem exibição e próxima sequência. Comparar respostas reais sanitizadas em clone. Testar base nova e legada, repetição e binário anterior. Proibidos reset, db push destrutivo, drop e reescrita de migrations publicadas.
4. Publicar primeiro API compatível e depois UI, manter builds, configurações e locks anteriores. Em divergência de valor, sessão, escrita ou regressão reproduzível parar promoção, voltar UI e API anterior compatível com as colunas presentes, manter adições e reconciliar escritas recentes. Backup serve para recuperação em instância separada, nunca sobrescrever produção como rollback de código.

### Evidências

Antes da conversão, usar node:test e fetch nativo contra processo atual e PostgreSQL isolado com fixtures sintéticas, depois app em porta efêmera. Comparar status, texto/JSON, tipos, cookies, headers e efeitos persistidos, normalizando apenas identificadores variáveis, relógio e tokens. Testar serviços puros com datas fixas em UTC e America/Sao_Paulo. Vitest + Testing Library para estados, erros, hooks e concorrência; Playwright com API real para cadastro → login → cartão → compra → fatura → meta → gráfico → saída e nova sessão. Guardar referência visual desktop/mobile e validar rede lenta (30 s), navegação, confirmações, edição, filtros, vazios e falhas. Critério por cenário, não percentual.

## Open Questions

Confirmar versões e comandos efetivos dos hosts, fuso, proxy, consumidores Bearer e estado das colunas antes do respectivo corte. Não há evidência local para presumir essas respostas.

### Sugestões futuras, fora desta aprovação
Definir se o indicador deve usar o mês corrente, decidir precedência de status entre cartões, tornar unicidade mensal atômica após estudar duplicados e avaliar paginação. Cada decisão altera resultado ou interação e deve ter proposta própria.
