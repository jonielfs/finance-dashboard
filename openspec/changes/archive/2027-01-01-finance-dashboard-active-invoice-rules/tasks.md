# Tasks

## 1. Histórico
- [x] 1.1 Calcular activeMonthKey em historySeries e expor no histórico; testar virada de ano, quitação, meses pagos, ausência de dados e janela UTC com npm test no backend.
- [x] 1.2 Cobrir cartões mistos e ordem invertida no teste unitário do serviço; verificar soma 600 e ausência de regressões nas séries e compromissos existentes.

## 2. Indicadores
- [x] 2.1 Atualizar HistoryData, validação de respostas e fixtures; testar chave presente, null e chave inválida no frontend.
- [x] 2.2 Adaptar App e indicators para usar o índice ativo; atualizar testes da regra anterior e verificar gasto 200, média 20, ideal 10, zeros, último dia e gráfico inalterado com npm test e npm run build no frontend.
- [x] 2.3 Substituir a regra antiga no README e conferir que o exemplo distingue soma entre cartões, seleção entre meses e divisores locais.

## 3. Versão e integração
- [x] 3.1 Atualizar manifestos e lockfiles dos dois pacotes, README e CHANGELOG; conferir versão 2.0.1 sem alterações de dependências.
- [x] 3.2 Validar no painel com data controlada que cadastrar fevereiro não desloca janeiro fechado, que a quitação avança a referência e que o gráfico conserva ambos os totais.
