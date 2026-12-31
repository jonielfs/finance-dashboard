# Compatibilidade com produção

## Catálogo Supabase Free — evidência enviada pelo responsável

PostgreSQL 17.6, sessão UTC. Complementa e prevalece sobre o DDL preliminar abaixo. Foram reportadas 28 colunas, 13 restrições validadas e oito índices. Não houve acesso direto ao ambiente.

- **Compatíveis no catálogo:** seis PKs com defaults de sequência, unicidade de User.email e Goal.userId (constraints em produção, índices únicos no Prisma). Purchase.startMonth obrigatório, sem purchaseDate. Invoice e Purchase.totalAmount e Goal.value numeric(10,2); Installment.amount double precision, paid false; Invoice.status OPEN. Não aplicar 002 nem renomear colunas.
- **Cinco FKs compatíveis:** UPDATE CASCADE em todas; DELETE RESTRICT de CreditCard e Goal para User e de Invoice e Purchase para CreditCard; DELETE CASCADE de Installment para Purchase. Confirmar exclusão seletiva no clone.
- **Divergências em aberto:** User.createdAt aceita NULL apesar do default now(); Goal.createdAt é obrigatório. Ambos e Invoice.referenceDate, Purchase.startMonth e Installment.dueDate são timestamp(6) sem fuso, contra timestamp(3) do modelo. Não inferir ocorrência de nulos ou microssegundos; medir e comparar clientes em clone sem preencher ou truncar.
- **Acesso:** RLS habilitado e não forçado nas seis tabelas, sem políticas ou triggers retornados. Conferir privilégios, propriedade e visibilidade com o papel efetivo da API; não desabilitar RLS. Teste como administrador não comprova acesso da aplicação.
- **Histórico:** public._prisma_migrations não resolvida. Não executar migrate deploy nem marcar histórico por inferência. Avaliar baseline separadamente. Posição das sequências, escritores, restauração e reconciliação ainda não demonstrados.

## Matriz de inventário — 2.1

| Ambiente ou referência | Compra e datas | Valores e vínculos |
|---|---|---|
| Supabase, conforme consultas do responsável | startMonth obrigatório, timestamp(6), User.createdAt anulável | (10,2) nos totais e meta, parcela double, cinco FKs conforme acima |
| Clone PostgreSQL 17 do [dump public](../../../../backend/database/backup-public.sh) | Restauração concluída sem proprietários nem ACLs; sem medição independente da precisão no clone | Contagens conferidas abaixo; não comprova privilégios ou valores |
| [SQL 001](../../../../backend/database/001_init.sql) seguido do [002](../../../../backend/database/002_add_start_month.sql) | purchaseDate → startMonth por truncamento e remoção da origem; timestamp sem precisão explícita, User.createdAt obrigatório | Tipos monetários e ações das FKs como na origem; não repetir 002 |
| Local limpo, [seis migrations](../../../../backend/prisma/migrations/) e [modelo](../../../../backend/prisma/schema.prisma) | 1 cria purchaseDate; 6 renomeia em tabela vazia. timestamp(3), User.createdAt obrigatório | 2 adiciona status; 3–4 ajustam decimais e meta; 5 volta parcela a double e define cascata. Diff local limpo |

Único escritor de produção informado pelo responsável: backend do Render. Na [consulta agregada](../../../../backend/database/check-restore.sql) da origem e na restauração local, respectivamente, as contagens coincidiram: User 1, CreditCard 3, Purchase 11, Installment 66, Invoice 40, Goal 1 (122 linhas). Na origem, zero nulos e zero frações submilissegundo nos cinco campos temporais. Os NULL de CreditCard significam “não aplicável”. Isso não elimina diferenças de schema nem prova igualdade por titular/mês, posição das sequências ou reversão do escritor.

## Referência preliminar anterior à consulta

Comparação documental em 30/12/2026. O DDL fornecido é um resumo, não um dump restaurável nem uma consulta ao catálogo. O relato de intervenções manuais justifica comparar o estado efetivo, não permite atribuir autoria ou data a diferenças.

A [sexta migration](../../../../backend/prisma/migrations/20261230170000_align_purchase_start_month/migration.sql) completa a instalação nova. No Compose local, após confirmar zero compras, renomeou apenas purchaseDate para startMonth; status atualizado, diff limpo e consulta Prisma bem-sucedida. Com apenas startMonth timestamp sem fuso obrigatório, mantém a estrutura, mas toma bloqueio exclusivo. Recusa legado populado com purchaseDate, ambas as colunas, nenhuma ou definição incompatível. Seguir o [procedimento de inventário e transição](../../../../backend/database/README.md): não repetir o histórico em PRD. Catálogo, precisão, histórico e dados de produção continuam sem validação.

| Objeto | DDL informado | Referência no repositório e consequência |
|---|---|---|
| Seis tabelas | ids inteiros com sequência e PK; email e Goal.userId únicos | Compatíveis em intenção. Goal é no máximo um por usuário, apesar de User.goals ser lista. Verificar propriedade e posição das sequências e índices efetivos. |
| Purchase | startMonth obrigatório, sem purchaseDate | Alinhado ao [modelo](../../../../backend/prisma/schema.prisma), não às cinco migrations históricas nem ao SQL 001 isolado. Resultado compatível com 002, sem prova de que foi aplicado. Mesmo com IF NOT EXISTS, o UPDATE de 002 referencia a coluna ausente. |
| Installment | amount double precision, paid false; FK para Purchase sem ações exibidas | Float correto. A [quinta migration](../../../../backend/prisma/migrations/20260430141806_cascade_installments/migration.sql) e 001 exigem DELETE e UPDATE CASCADE. O [controller](../../../../backend/src/controllers/purchaseController.ts) apaga só o pai. Sem cascata nem trigger equivalente, a FK bloqueia compras com parcelas e o catch retorna 500. |
| Outras quatro FKs | CreditCard e Goal → User; Invoice e Purchase → CreditCard | Mesmos vínculos obrigatórios; migrations finais e 001 usam DELETE RESTRICT e UPDATE CASCADE. Se literal, a omissão significa [NO ACTION](https://www.postgresql.org/docs/17/ddl-constraints.html#DDL-CONSTRAINTS-FK), não prova de equivalência. Não confundir restrição imediata com verificação adiável. |
| User.createdAt | DEFAULT now(), aceita NULL no texto | Prisma, init e 001 exigem valor. Default não impede NULL explícito. Contar nulos e reproduzir leitura completa no login; não inventar data de cadastro. Goal.createdAt aparece obrigatório como previsto. |
| Invoice.totalAmount, Purchase.totalAmount, Goal.value | numeric sem modificadores visíveis | Prisma e 001 especificam (10,2). Se irrestrito, valores com mais de duas casas ou fora de ±99.999.999,99 podem sofrer arredondamento ou falhar ao restringir. Não converter. Invoice.status continua texto com OPEN padrão. |
| Cinco timestamps | sem fuso, precisão não exibida | DateTime padrão do conector usa timestamp(3); SQL manual sem precisão explícita. Comparar microssegundos antes da serialização JS e calendário após ida e volta; não reinterpretar como timestamptz. |

## Decisão por ambiente após aprovação

1. Pela conexão administrativa de leitura, registrar versão, TimeZone, schema e identificadores exatos. Obter format_type com atttypmod, attnotnull, defaults, pg_get_constraintdef, convalidated, deferibilidade, índices, triggers, políticas RLS e grants do papel da aplicação. Comparar com histórico e checksums de _prisma_migrations se existir. Exportações podem omitir modificadores, ações e objetos auxiliares.
2. Em restauração isolada, comparar três referências: catálogo real, banco novo pelas migrations e modelo esperado pelo cliente. Gerar apenas relatório de diferenças, nunca encaminhá-lo para execução. Registrar por coluna/FK: equivalente, divergência tolerada com teste, ou bloqueio. Se não houver histórico confiável, planejar [baseline](https://www.prisma.io/docs/orm/prisma-migrate/workflows/baselining) separado, sem marcar migrações não comprovadas como aplicadas.
3. Medir por campo nulos, valores não finitos, escala efetiva, magnitude e frações inferiores a milissegundo. Comparar valores exatos no PostgreSQL, não só JSON arredondado. Exercitar ambos os clientes com dados sintéticos limítrofes, inclusive valores que o banco atual rejeita. Mesmo valor armazenado, mesma resposta e mesma rejeição são critérios distintos.
4. Reproduzir remoção com e sem parcelas em bases descartáveis com as duas variantes de FK. Se o ambiente restringe, não ativar cascata nem excluir filhos na aplicação por conveniência: isso mudaria comportamento e poderia apagar dados. Submeter a divergência à decisão explícita antes do corte. Se houver precisão extra ou nulos, preferir mapear o estado comprovado sem estreitar tipos; qualquer saneamento é decisão separada.
5. Liberar sem DDL quando leituras, escritas e retorno ao cliente antigo forem equivalentes. Para instalações novas, versionar caminho reproduzível que chegue a startMonth sem depender do script destrutivo, conforme [plano](design.md). Não usar produção para testes de escrita.

## Decisão após ensaio no clone — 2.3 e 2.4

[Ensaio e resultados](verification.md#ensaio-local-do-backup-public). A reconciliação integral compara o dump restaurado antes e depois da troca de escritores. Da origem ativa só foram comparados catálogo e agregados fornecidos; não há prova sobre gravações posteriores.

- Preservar cinco FKs e tipos financeiros existentes. CASCADE remove apenas os filhos da compra sintética; NO ACTION bloqueia ambos os clientes. Não converter uma variante na outra em produção.
- Manter os cinco timestamp(6) sem alteração. As leituras JS perdem frações menores que ms em ambos os clientes; não regravar datas a partir de JS para normalizar. Frações ausentes na amostra; verificar novamente antes do corte.
- **5.3 — opção A aprovada:** User.createdAt NULL continua permitido na origem. A API rejeita a leitura dessa conta no login e no cadastro duplicado antes de comparar a senha ou emitir sessão, como no Prisma 6. Não preencher nem impor NOT NULL. O detalhe do erro de login é fixo, sem diagnóstico interno do driver.
- Histórico não localizado: nenhum deploy de migrations, baseline ou DDL automático. RLS e privilégios efetivos ainda exigem verificação no ambiente equivalente. Após resolver bloqueios, trocar somente o binário, preservando segredo de sessão, banco e sequências; para voltar, retirar o novo escritor e iniciar a versão anterior com seu build e configuração. Reconciliar escritas recentes; não restaurar o dump sobre a base ativa.
