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
