# financial-overview Specification

## Purpose
Manter as diferentes definições de média, meta e compromissos da visão financeira.

## Requirements

### Requirement: Meta individual
O serviço SHALL manter uma única meta por titular.

#### Scenario: Ausência e gravação
- **WHEN** GET /goal inicialmente retorna null e POST /goal recebe value 0 e depois 100
- **THEN** retorna 201 e depois 200 com o mesmo id e value numérico; null ou ausência de value retorna 400

### Requirement: Resumo e séries
A API SHALL preservar as duas leituras financeiras sem uniformizar fórmulas.

#### Scenario: Resumo no dia dez
- **WHEN** as únicas faturas são 100 e 200 neste mês e não há meta
- **THEN** GET /dashboard retorna totalMonth 300, avgDaily 30, avgMonthly 150 por fatura desde o corte móvel de 12 meses, goal e comparison nulos, totalOpen das parcelas não pagas e installmentsByMonth de todas as parcelas por YYYY-MM UTC

#### Scenario: Histórico e compromissos
- **WHEN** há dois meses de totais positivos 100 e 200, uma parcela não paga de 50 em mês com única fatura PAID e outra de 30 fora da janela sem fatura
- **THEN** GET /dashboard/history retorna months de seis meses antes a seis depois de currentMonthKey UTC, totals e commitments alinhados com zeros nas lacunas, inclui os 50 na série se dentro da janela, openCommitments 30, avg constante 150 e goals constante zero sem meta

#### Scenario: Meta definida
- **WHEN** o mês soma 300 e a meta é 250
- **THEN** comparison é 50 e os treze pontos de goals valem 250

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
