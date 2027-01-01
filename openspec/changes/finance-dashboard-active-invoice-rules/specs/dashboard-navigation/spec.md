## MODIFIED Requirements

### Requirement: Indicadores visuais
O painel SHALL usar o total e a meta da referência ativa para gasto, média diária e ideal diário, preservando o calendário local de hoje nos divisores, a formatação brasileira e a média móvel própria do gráfico.

#### Scenario: Lacuna e projeção
- **WHEN** os três últimos totais são 100, 0 e 300, o último é futuro e o primeiro é a referência ativa
- **THEN** o gráfico mantém lacuna no zero, média final 200, linhas de parcelas e meta, e os indicadores usam R$ 100,00

#### Scenario: Sem gastos positivos
- **WHEN** não existe total positivo na série mesmo havendo meta salva
- **THEN** os indicadores usam zero para gasto e meta

#### Scenario: Cálculos diários
- **WHEN** em 10 de dezembro janeiro é ativo com total 200, meta 410 e fevereiro soma 100
- **THEN** o gasto é R$ 200,00, a média diária R$ 20,00 e o ideal diário R$ 10,00

#### Scenario: Sem mês ativo
- **WHEN** activeMonthKey é null mesmo com projeções positivas
- **THEN** gasto, meta e indicadores diários ficam zerados
