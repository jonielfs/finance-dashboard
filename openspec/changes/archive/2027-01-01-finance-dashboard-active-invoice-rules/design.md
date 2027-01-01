# Design

## Context
App usa o histórico, não o resumo de GET /dashboard. indicators procura o último ponto positivo após chartPoints formatar as datas. O histórico já recebe referenceDate, status e valores por titular, mas não expõe status ao navegador.

## Goals / Non-Goals
Separar seleção e soma sem consulta extra. Não mudar persistência, resumo, parcelas, openCommitments ou séries.

## Decisions
- Em historySeries, acumular por chave UTC presença de fatura e de pendência (OU lógico), reutilizando os totais. Não usar invoiceStatusMap: a última linha sobrescreve as anteriores. Percorrer months em ordem cronológica conforme a especificação financeira. Priorizar OPEN globalmente saltaria janeiro fechado; filtrar as pagas da soma apagaria gastos reais.
- Retornar só activeMonthKey adicional. No frontend validar chave nula ou presente em months e obter totals e goals pelo mesmo índice antes da formatação. Evita duplicar valores e transportar faturas individuais. Sem referência ou sem gasto positivo, zerar os indicadores.
- Preservar dia local e dias restantes (mínimo um), com saldo de meta limitado inferiormente a zero. Usar dias do vencimento mudaria o significado dos cards.

## Risks / Trade-offs
- Referência futura e dia de hoje podem divergir → testar dezembro/janeiro e documentar os divisores.
- Janela limitada → não buscar pendências anteriores ao mês corrente nem fora dos 13 pontos. A seleção avança ao quitar a última pendência, não por simples cadastro de mês posterior.

## Migration Plan
Publicar backend antes do frontend e reverter na ordem inversa. Sem migração de dados.
