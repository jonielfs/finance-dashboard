# card-ledger Specification

## Purpose
Conservar os vínculos entre cartões, despesas parceladas e faturas de cada titular.

## Requirements

### Requirement: Cartões
A API SHALL preservar criação, listagem e remoção por titular.

#### Scenario: Ciclo de cartão
- **WHEN** o usuário envia name a POST /cards
- **THEN** recebe 201 com id, name e userId, GET /cards inclui o cartão e DELETE /cards/:id sem vínculos retorna 200 com message

#### Scenario: Exclusão protegida
- **WHEN** o cartão é alheio ou possui compras ou faturas
- **THEN** a exclusão retorna respectivamente 404 ou 500 com error e conserva os vínculos

### Requirement: Parcelamento
A API SHALL manter valores numéricos, calendário, ordenação e exclusão vinculada.

#### Scenario: Centavos e virada anual
- **WHEN** em São Paulo POST /purchases recebe description, cardId próprio, totalAmount 100, installments 3 e startMonth 2026-12
- **THEN** retorna 201 com installmentsList de 33.33, 33.33 e 33.34 numeradas de 1 a 3, vencendo no primeiro dia UTC de dezembro a fevereiro, paid falso; GET /purchases ordena por startMonth decrescente

#### Scenario: Exclusão
- **WHEN** DELETE /purchases/:id recebe compra própria em base com a cascata prevista pelo Prisma
- **THEN** responde 200 com success verdadeiro e remove suas parcelas sem alterar faturas

### Requirement: Faturamento
A API SHALL preservar sugestão mensal, validações e manutenção independente das parcelas.

#### Scenario: Sugestão
- **WHEN** GET /invoices/suggested recebe year e month
- **THEN** suggestedTotal soma parcelas do mês UTC inclusive pagas, restringindo por cardId se enviado; sem ano ou mês retorna 400

#### Scenario: Inclusão e duplicidade
- **WHEN** POST /invoices recebe cardId próprio, referenceDate YYYY-MM-DD e totalAmount positivo sem status
- **THEN** retorna 201 com OPEN, total numérico e referência ao meio-dia local; nova inclusão sequencial no mesmo cartão e mês retorna 400

#### Scenario: Manutenção
- **WHEN** PUT /invoices/:id atualiza totalAmount e opcionalmente status
- **THEN** aceita OPEN, CLOSED e PAID, mantém status omitido, rejeita texto desconhecido não vazio com 400; GET /invoices ordena por referência decrescente e DELETE /invoices/:id retorna message

#### Scenario: Outro titular
- **WHEN** alguém tenta editar ou excluir fatura ou excluir compra de terceiro
- **THEN** recebe 404 e nenhum registro é modificado

### Requirement: Compatibilidade da persistência
A modernização SHALL preservar os valores armazenados e os efeitos de escrita do ambiente de origem, sem presumir que toda instalação reproduz as migrations.

#### Scenario: Compra vinculada sem cascata
- **WHEN** uma base de caracterização possui FK impeditiva sem mecanismo de remoção dos filhos e o titular tenta excluir uma compra com parcelas
- **THEN** a referência retorna 500 com error "Erro ao deletar compra", mantém compra e parcelas e uma mudança desse resultado exige aprovação específica

#### Scenario: Base com mês inicial já migrado
- **WHEN** a base contém apenas startMonth e uma compra atravessa a virada do ano
- **THEN** clientes anterior e novo leem os mesmos meses, valores e parcelas e gravam novas compras sem exigir purchaseDate

#### Scenario: Precisão ou nulabilidade divergente
- **WHEN** o clone contém valor monetário com três casas, timestamp submilissegundo ou User.createdAt nulo aceito pela origem
- **THEN** a migração não arredonda, preenche nem descarta dados e a promoção fica bloqueada se o novo cliente divergir da leitura ou escrita de referência
