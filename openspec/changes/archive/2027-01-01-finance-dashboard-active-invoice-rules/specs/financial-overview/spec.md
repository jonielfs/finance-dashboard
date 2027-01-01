## ADDED Requirements

### Requirement: Referência ativa do histórico
GET /dashboard/history SHALL retornar activeMonthKey (YYYY-MM UTC ou null) na janela de 13 meses do titular. Selecionar o primeiro mês desde currentMonthKey com alguma OPEN ou CLOSED; na ausência, o último mês até currentMonthKey com faturas exclusivamente PAID. O total do mês inclui todas as faturas, independentemente da ordem e do status.

#### Scenario: Cadastro antecipado
- **WHEN** em dezembro de 2026 o mesmo cartão tem dezembro PAID 300, janeiro CLOSED 200 e fevereiro OPEN 100
- **THEN** activeMonthKey é 2027-01 e fevereiro permanece na série com 100

#### Scenario: Avanço
- **WHEN** em janeiro a última pendência de janeiro é paga e fevereiro está aberto
- **THEN** a próxima consulta seleciona fevereiro

#### Scenario: Cartões distintos
- **WHEN** no mês atual há três cartões com OPEN 100, CLOSED 200 e PAID 300
- **THEN** o mês atual é selecionado e seu total é 600 em qualquer ordem

#### Scenario: Apenas pagas
- **WHEN** só há faturas pagas no mês anterior, atual e seguinte
- **THEN** o mês atual é selecionado

#### Scenario: Sem referência elegível
- **WHEN** não há faturas na janela ou só há pagas futuras
- **THEN** activeMonthKey é null
