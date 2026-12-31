# Execução após aprovação

Ver [relatório de verificação e retomada](verification-report.md) e [evidências locais](verification.md).
Cada lote deve produzir diff isolado, evidência antes/depois e referência do build anterior. Não avançar com divergência não aprovada. Reverter código e locks juntos, nunca desfazer dados por reset.

## 1. Referência reproduzível
- [x] 1.1 Registrar versões, comandos reais de build/start, origens, proxy, fuso e modos de conexão sem valores secretos; confirmar ambiente Node 24 nos dois hosts.
- [x] 1.2 Reproduzir locks com npm ci em ambiente descartável, atualizar a matriz com peers, engines e auditoria; identificar alcance dos dois avisos antes de liberar qualquer build.
- [x] 1.3 Preparar PostgreSQL 17 isolado compatível com o schema usado pela aplicação e fixtures de dois titulares; impedir conexão da suíte a ambientes compartilhados.
- [x] 1.4 Caracterizar as 20 operações e efeitos em banco com node:test e fetch; incluir limites, falhas, isolamento, ordens de status e cookies, sem salvar segredos.
- [x] 1.5 Registrar E2E e capturas da UI original, indicadores, p95, memória, consultas e bundle com carga fixa; reproduzir referência em duas execuções.

## 2. Compatibilidade de persistência
- [x] 2.1 Comparar catálogo via [inspect.sql](../../../../backend/database/inspect.sql) em modo somente leitura, SQL 001/002, seis migrations e schema em matriz por ambiente; comprovar restauração em clone e identificar escritores.
- [x] 2.2 Ensaiar instalação limpa e cada variante legada conforme design; se necessário preparar ponte aditiva e SQL idempotente sujeito a revisão. Bloquear conflitos, não executar SQL 002.
- [x] 2.3 Provar reconciliação completa e retorno ao escritor anterior no clone; documentar caminho sem DDL onde já houver paridade.
- [x] 2.4 Registrar a decisão por objeto do [diagnóstico de produção](persistence.md), incluindo as cinco FKs, nulos, precisão e histórico. Provar em clones os dois resultados de exclusão e impedir promoção com diferenças sem decisão.
- [x] 2.5 Validar provisionamento limpo até startMonth e comparar catálogo final com o alvo aprovado; comprovar que a via de produção não repete 001/002 nem depende de purchaseDate ausente.

## 3. Linha de base TypeScript
- [x] 3.1 Configurar strict, tipos, ESLint, Prettier e CI por pacote; validar build misto sem sobrescrever fontes e falha intencional de tipo detectada no CI.
- [x] 3.2 Separar app e servidor, testar porta efêmera e validar dev/watch, build e start do artefato em ambiente equivalente ao Render.
- [x] 3.3 Converter serviços puros e formatação primeiro; testar arredondamento, virada de ano, dia final, janela móvel e fusos com as mesmas entradas antigas.

## 4. API
- [x] 4.1 Tipar sessão, configuração e middlewares; verificar precedência de credenciais, CORS, rate limit e logs sem dados sensíveis.
- [x] 4.2 Migrar cartões e meta, depois compras, faturas e dashboard por lote; comparar guardas, erros centralizados, DTOs e escrita aninhada com fixtures de cada rota.
- [x] 4.3 Converter entrada, imports e configs para ESM NodeNext; executar build limpo e suíte ainda com cliente 6 antes de trocar o driver.
- [x] 4.4 Atualizar Express, Helmet e dotenv separadamente; comparar HTTP, headers e precedência de ambiente, preservando versões anteriores se houver incompatibilidade.

## 5. Prisma isolado
- [x] 5.1 Validar suporte e auditoria do par 7 e adaptador em build isolado; se reprovado, interromper promoção e revisar alternativa 8 conforme matriz.
- [x] 5.2 Migrar config, geração explícita e conexão; testar pool, TLS, PgBouncer, shutdown e inicialização sem executar DDL.
- [x] 5.3 Comparar leituras e escritas no clone, precisão e latências (incluir três casas decimais, microssegundos e createdAt nulo quando aceitos pela origem); repetir auditoria de build e runtime e demonstrar rollback do cliente.

## 6. Interface
- [x] 6.1 Tipar apiFetch, eventos e DTOs contra os mesmos exemplos da API; testar concorrência, falha sem JSON, sessão expirada e login inválido.
- [x] 6.2 Migrar componentes, páginas, App, entrada e configs para TS/TSX; testar hooks, limpeza, alerta de cadastro, retorno por recarga, espera de 30 s e saída local mesmo com falha HTTP.
- [x] 6.3 Atualizar React/DOM/tipos juntos, depois Recharts e tooling em lotes distintos; validar filtros, confirmação, gráfico responsivo, tooltip e cores com Playwright e capturas de referência.

## 7. Liberação
- [x] 7.1 Remover allowJs e ferramentas substituídas; comprovar ausência de JS/JSX autoral e passar instalação limpa, lint, formato, tipos, testes, build e auditoria em ambos os pacotes.
- [x] 7.2 Documentar execução local e deploy, testar API nova com UI antiga e vice-versa, comparar métricas com referência e validar reversão pela [alternativa aprovada](verification-report.md#decisão-72): ensaio em clone isolado em vez de homologação hospedada.
- [x] 7.3 Após revisão das evidências, promover somente lotes compatíveis, API antes da UI; monitorar 401/5xx, conexões, tempos e totais, aplicar plano de retorno em divergência.

## 8. Ressalvas locais da verificação — executar antes da liberação
- [x] 8.1 Atualizar design.md e persistence.md com a sexta migration, resultado local, restrições para legado populado e distinção entre correção local e validação pendente de PRD.
- [x] 8.2 Validar em runtime os DTOs de sucesso consumidos por apiFetch; compartilhar exemplos sanitizados entre suítes e provar tratamento de respostas inválidas sem regressão de meta nula, não JSON ou 401.
- [x] 8.3 Tornar permanentes os cenários avulsos de resumo no dia 10, meta e histórico, sugestão com parcela paga e JWT expirado; testar ordenação e exclusão seletiva com múltiplos registros e titulares conforme o [relatório](verification-report.md).
- [x] 8.4 Classificar erros internos por código seguro e ID da requisição; testar falhas Prisma e desconhecidas sem vazar dados nos logs nem modificar respostas públicas.
