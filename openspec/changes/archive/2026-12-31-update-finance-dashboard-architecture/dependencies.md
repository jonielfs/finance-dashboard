# Matriz de decisão — 30/12/2026

Versões efetivas dos dois package-lock (não os mínimos dos manifestos) → candidatas. Consulta ao [registro npm](https://registry.npmjs.org/) por pacote em /latest, metadados engines, peers e histórico das exceções. Retrato da consulta, não garantia de disponibilidade futura ou instalação testada. Renovar antes de cada lote, excluir prévias e registrar diferenças. Mesma versão significa manter.

| Backend | Lock → alvo | Razão / prova exigida |
|---|---|---|
| express | 5.2.1 → 5.3.0 | permanecer em 5; testar parser, rotas e rejeições |
| prisma, @prisma/client | 6.19.3 → 7.10.1 juntos | último par clássico; CLI 8.0.1 é outra API, ver abaixo |
| bcrypt | 6.0.0 | provar binário no Linux alvo e hashes antigos |
| jsonwebtoken | 9.0.3 | preservar assinatura, expiração e claims |
| cookie-parser / cors | 1.4.7 / 2.8.6 | manter cookies e preflight com credenciais |
| express-rate-limit | 8.7.6 | compatível Express ≥4.11; validar proxy e 429 |
| dotenv | 17.4.2 → 18.0.10 | major isolado: comparar precedência, expansão, silêncio e carregamento CLI; não sobrescrever env do host |
| helmet | 8.1.0 → 9.0.0 | Node ≥22; comparar todos os headers e acesso cross-origin antes de liberar |
| nodemon (dev) | 3.1.15 → retirar após equivalência | node --watch sobre saída compilada + tsc --watch; manter até testar reinício |

| Frontend | Lock → alvo | Razão / prova |
|---|---|---|
| react / react-dom | 19.2.5 → 19.3.1 juntos | par exigido pelo DOM; efeitos, formulários e StrictMode |
| recharts | 3.8.1 → 3.11.3 | aceita React 19; verificar tooltip, nulos, tamanho e react-is transitivo 19.2.5 alinhado à versão do React na resolução |
| @types/react / @types/react-dom | 19.2.14 / 19.2.3 → 19.3.4 / 19.3.0 | peer DOM requer tipos ^19.3.0 |
| vite / @vitejs/plugin-react | 8.4.6 / 6.0.1 → 8.4.6 / 6.4.0 | plugin exige Vite 8; testar refresh, build e preview sem compilador opcional |
| eslint / @eslint/js | 10.17.0 / 10.0.1 | reutilizar flat config também no servidor; Node 24 aceito |
| eslint-plugin-react-hooks / eslint-plugin-react-refresh | 7.1.1 / 0.5.2 → 7.1.1 / 0.5.8 | compatíveis ESLint 10; inspecionar dependências de efeitos |
| globals | 17.5.0 → 17.15.1 | separar browser e Node |

## Novas diretas propostas (dev salvo indicação)

| Pacote e versão candidata | Finalidade e ganho | Alternativa / impacto |
|---|---|---|
| typescript 6.0.3 | compilação estrita nos dois projetos | 7.1.2 é latest mas fora do peer do lint; 6 satisfaz Prisma ≥5.4; fixar versão e configurar target/types explicitamente |
| typescript-eslint 8.79.0 | análise TS no ESLint 10, promessas esquecidas | apenas tsc é mais rápido mas cobre menos; peer TS ≥4.8.4 e <6.1; restringir análise tipada aos fontes |
| prettier 3.10.3 | formato idêntico nos pacotes | editor isolado não garante CI; separar formatação de lógica, excluir gerados |
| @types/node 24.19.5 | APIs do runtime, não expor Node ao browser | latest 26.6.12 só com runtime 26; custo de sincronização |
| @types/express 5.0.6, @types/cors 2.8.19, @types/cookie-parser 1.4.10 | tipar handlers, origem e cookies | declarações manuais divergem; verificar augmentations e campos não confiáveis |
| @types/bcrypt 6.0.0, @types/jsonwebtoken 9.0.10 | assinaturas de hash e JWT | stubs locais ocultam erros; ainda validar payload |
| @prisma/adapter-pg 7.10.1 (runtime) | conectar cliente 7 ao Postgres existente | manter 6 adia migração; traz pg ^8.16.3 (latest 8.23.1), pool e TLS novos; não declarar pg diretamente sem import |
| vitest 5.1.2 | testes TS, relógio e mocks com Vite 8 | node:test custa menos e será usado na API; Vitest só no frontend |
| @testing-library/react 16.3.3 e @testing-library/dom 10.4.2 | renderizar React 19 e consultar por papel, DOM é peer obrigatório | React act + seletores manuais exigem mais manutenção; custo dev |
| jsdom 31.3.0 | DOM rápido para componentes e hooks | browser real é mais fiel mas lento; requer Node 24.15+ na linha 24, sem layout real |
| @playwright/test 1.66.1 | validar cookies, layout e jornadas reais | smoke manual não repetível; instalar navegador só no job E2E |

[Node](https://nodejs.org/en/about/previous-releases) e [distribuições](https://nodejs.org/dist/index.json): usar 24.24.0 LTS como referência inicial, em linha com .nvmrc 24, atualizar patches de segurança. 26.15.1 LTS oferece horizonte maior, mas exige validar suporte simultâneo dos hosts, bcrypt e tipos; ensaiar em CI separado antes de mudar o padrão. PostgreSQL 17-alpine é tag móvel local, não inferir versão do Supabase; manter major e registrar digest/patch testado, sem upgrade físico nesta mudança.

[Prisma 7](https://www.prisma.io/docs/orm/more/upgrade-guides/upgrading-versions/upgrading-to-prisma-7) preserva consultas e permite separar driver da lógica. [Prisma 8](https://www.prisma.io/docs/orm/more/upgrade-guides/upgrading-versions/upgrading-to-prisma-8) admite schema existente via prisma7Schema, mas exige reescrita integral desde 6 ou convivência por rota desde 7. Preferir 7 como etapa compatível, não misturar CLI 8 com client 7. Se 7 não passar segurança/suporte, não publicar: avaliar 8 por rota com novo inventário de pacotes e revisão antes da adoção.

## Resolução transitiva e segurança

157 entradas não raiz no lock backend e 211 no frontend (incluem diretas, dev, binários opcionais e instalações aninhadas; não são contagens de módulos carregados). npm audit sem fix: frontend zero achados; backend quatro nós high, não quatro falhas independentes. prisma → @prisma/config 6.19.3 → [deepmerge-ts 7.1.5](https://github.com/advisories/GHSA-ggr8-5vv4-36mx) e [effect 3.21.0](https://github.com/advisories/GHSA-7589-6fvf-x4pw). O CLI hoje é dependência de produção. A recomendação automática salta para 8.0.1; não aplicar à força. Isolar CLI no build se o host instalar dev antes de gerar; auditar também build, não só runtime. Verificar caminhos efetivos com npm explain, árvore completa com npm ls --all, diferenças de lock, peers, binários opcionais do Vite por plataforma, audit completo e --omit=dev. Não presumir correção pelo major; bloquear promoção com risco alto alcançável não resolvido. Zero alertas não prova segurança.

## Revisão da matriz

Tags latest das diretas e das novas candidatas reconferidas no registro npm em 30/12/2026. Distinguir prisma (8.0.1) de @prisma/client e @prisma/adapter-pg (7.10.1); não atualizar os três por tag indiscriminadamente. A auditoria acima é o retrato do levantamento anterior, não uma nova execução nesta revisão. Na API, reutilizar eslint e @eslint/js nas versões da tabela para aplicar as mesmas regras sem criar um terceiro pacote; alternativa: somente tsc, perdendo checagens de estilo e de promessas. Custo restrito a dev/CI.

## Resultado da implementação local — 30/12/2026

- Node 24.22.2 disponível no NVM local, não o patch 24.24.0 de referência. A linha 24 é selecionada pela configuração do projeto. Instalação limpa e builds sem erros de engines ou peers nesse runtime. Revalidar patch e imagem dos hosts antes do corte.
- Reproduzidos os dois locks originais em cópia descartável. O código HTTP não importa deepmerge-ts nem Schema.TemplateLiteral; os dois alertas originais estavam na árvore de configuração da CLI. Isso não exclui risco no build. O par 7.10.1 com PrismaPg elimina o caminho antigo de deepmerge-ts, mas o primeiro ensaio ainda apontou effect 3.20.0 e mysql2 3.24.4 ([aviso](https://github.com/advisories/GHSA-f763-mv98-7rv9)), mesmo com a CLI em dev por causa da resolução de peers. A aplicação não opera MySQL.
- Overrides limitados a @prisma/config → effect 3.22.6 e prisma → mysql2 3.27.0. São transitivas, não novas APIs. Mantêm os majors e evitam salto incompatível da CLI; como substituem pins do fornecedor, revalidar geração, diff e integração a cada atualização e remover quando a resolução nativa estiver corrigida. Audit completo e sem dev: zero achados nos dois projetos na verificação local.
- React/DOM/react-is principal 19.3.1. O react-is 17 aninhado pertence ao pretty-format dos testes. Recharts 3.11.3 aumentou o total transferido no painel; carga sob demanda evita levar o gráfico ao login. Nodemon mantido para orquestrar recompilação e reinício somente após tsc bem-sucedido. Não foi comprovada equivalência com dois watchers independentes.
