# dashboard-navigation Specification

## Purpose
Preservar navegação sem troca de rotas, feedback assíncrono e leitura dos gráficos.

## Requirements

### Requirement: Acesso e navegação
A interface SHALL preservar páginas, formulários e estados de espera.

#### Scenario: Entrada
- **WHEN** o visitante sem sessão alterna entre login e cadastro e entra com sucesso
- **THEN** a raiz recarrega, valida a sessão e abre o painel com acesso a cartões, compras, faturas, meta e saída

#### Scenario: Operações concorrentes
- **WHEN** duas chamadas estão pendentes e uma falha
- **THEN** o indicador global permanece até a última terminar; 401 fora do login retorna à autenticação, enquanto credenciais incorretas exibem erro no login

#### Scenario: Filtros e cancelamento
- **WHEN** o usuário combina filtros de ano e cartão em faturas e cancela a confirmação de exclusão
- **THEN** somente resultados correspondentes aparecem e não ocorre exclusão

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
