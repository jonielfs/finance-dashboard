# PostgreSQL — operações separadas por ambiente

## Instalação local via migrations

Em backend, confirme o destino de DATABASE_URL. Para banco local vazio, execute
`npx prisma migrate deploy`. Para uma base local com as cinco migrations
originais concluídas, confira antes `npx prisma migrate status` e o
[estado das colunas](purchase-state.sql). Se houver apenas purchaseDate e
nenhuma compra, o mesmo deploy aplicará somente a
[sexta migration](../prisma/migrations/20261230170000_align_purchase_start_month/migration.sql).
Ela renomeia a coluna, preservando tipo e obrigatoriedade. Verifique com
`npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code`.

Não use migrate deploy em uma base criada por db push ou SQL manual sem antes
reconciliar o histórico. No Supabase, se startMonth já existe e é compatível,
não há coluna a renomear. A sexta migration isolada não altera essa estrutura;
isso não torna seguro executar as cinco anteriores. Não automatizar no start.

## Instalação existente

O build gera o cliente e o start abre o servidor; nenhum deles migra dados.
Supabase pode usar PgBouncer no runtime. Não reutilize automaticamente a URL
do pool para administração. Use papel de leitura e conexão apropriada para
[inspecionar metadados](inspect.sql). Compare restrições, precisão e colunas com
[o diagnóstico](../../openspec/changes/archive/2026-12-31-update-finance-dashboard-architecture/persistence.md).
O relatório não verifica o conteúdo das linhas, sequências ou escritores.

- Somente startMonth compatível: nenhuma escrita de migração.
- Apenas purchaseDate com dados: a sexta migration recusa a conversão automática. Não publicar o novo binário. Manter a coluna e os escritores
  antigos; ensaiar ponte aditiva em restauração isolada. Confirmar fuso e semântica
  antes de qualquer preenchimento. Não inferir um dia a partir do mês.
- Duas colunas: detectar conflitos, não sobrescrever. Sem nenhuma: interromper.
- FK impeditiva pode retornar 500 em vez de apagar parcelas. Não ativar cascata
  automaticamente. Nulos e precisão adicional exigem comparação com dados reais
  em ambiente autorizado, sem divulgar dados pessoais.

As cinco migrations históricas e o SQL 001 não criam startMonth. O SQL 002
remove purchaseDate e não é seguro para reaplicação. Não repetir esses arquivos
nem marcar migrations como aplicadas apenas para eliminar diferenças.

Para reproduzir os dois comportamentos de exclusão, use na raiz
`npm --prefix backend run test:integration` e depois
`bash backend/test/isolated.sh restrict`. Cada execução cria um PostgreSQL 17
descartável com porta aleatória em loopback e não usa o volume do Compose.

O [diagnóstico das colunas](purchase-state.sql) classifica a base sem ler
registros. A suíte de integração também executa [um ensaio sintético](../test/legacy.sh)
em outro banco do contêiner: preserva a data original, só preenche nulos, repete
o preenchimento e verifica que um conflito não foi sobrescrito. Não é uma
migração para ambientes compartilhados.
