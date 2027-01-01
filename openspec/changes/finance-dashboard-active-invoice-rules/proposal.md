# Proposal

## Why
Os cards seguem o último total positivo do gráfico. Cadastrar fevereiro antecipadamente substitui janeiro mesmo quando janeiro ainda está fechado e não pago.

## What Changes
- Escolher o primeiro mês com OPEN ou CLOSED a partir do mês corrente; sem pendências elegíveis, usar o último mês pago até o atual.
- Somar todos os cartões do mês escolhido, inclusive os já pagos. Manter projeções no gráfico.
- Entregar a correção na versão 2.0.1.

## Capabilities

### New Capabilities
Nenhuma.

### Modified Capabilities
- `financial-overview`: informar a referência ativa no histórico.
- `dashboard-navigation`: substituir a regra do último ponto positivo nos indicadores.

## Impact
Extensão aditiva de GET /dashboard/history, contratos e cálculos do frontend, testes e documentação. Sem migração ou dependências novas.
