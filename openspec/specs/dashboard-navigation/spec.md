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
O painel SHALL preservar formatação brasileira e a média móvel própria.

#### Scenario: Lacuna e projeção
- **WHEN** os três últimos totais são 100, 0 e 300 e o último é futuro
- **THEN** o gráfico mantém lacuna no zero, média final 200, linhas de parcelas e meta e usa o último total positivo de R$ 300,00 nos indicadores

#### Scenario: Sem gastos positivos
- **WHEN** não existe total positivo na série mesmo havendo meta salva
- **THEN** os indicadores derivados do último ponto positivo usam zero para gasto e meta
