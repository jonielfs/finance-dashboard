# Changelog

## [2.0.1] - 2027-01-01

### Fixed
- Os indicadores usam o mês ativo das faturas, sem antecipar gastos de meses posteriores já cadastrados no gráfico.

## [2.0.0] - 2026-12-31

### Changed
- Projeto passa a utilizar typescript com testes uintários de forma a dar mais segurança nas evoluções e manutenções.

## [1.1.3] - 2026-06-05

### Changed
- Exibido o valor das pancelas apenas com a soma das parcelas pendentes.

## [1.1.2] - 2026-06-02

### Changed
- Ajuste na exibição do valor de média de gastos.

## [1.1.1] - 2026-05-24

### Changed
- Melhor orientação para preenchimento dos campos do cadastro de compras parceladas. 

## [1.1.0] - 2026-05-23

### Changed
- Exibidas mensagens de erro vindas do backend ao invés de mensagens genéricas;
- Adicionado loading para as requisições.

## [1.0.10] - 2026-05-19

### Changed
- Tecla enter acionando botão de login e valor parcela sendo exibida na listagem de compras.

## [1.0.9] - 2026-05-07

### Changed
- Pequenos ajuste com tratamentos de erro quando a navegação ocorre com o token expirado.

## [1.0.8] - 2026-05-04

### Changed
- Alterada ordem dos itens de menu para ficar ordanado dos mais para os menos utilizados e eliminada a redundância de CHANGELOG.

## [1.0.7] - 2026-05-03

### Added
- Adicionado loading para requisições mais demoradas ou redes mais lentas.

## [1.0.6] - 2026-05-03

### Changed
- Alteração do significado do campo data do cadastro de compras parceladas. Anteriormente indicávamos a data da compra, mas como usávamos a data para calcular e exibir a primeira e demais parcelas no gráfico e na prática a primeira parcela cai às vezes no mesmo mês da compra, às vezes no mês posterior, foi decidido deixar esse campo para que o usuário já informe o mês da primeira parcela após a compra e com isso podemos exibir de forma mais fácil no gráfico a informação correta.


## [1.0.3] - 2026-05-02

### Changed
- Ajustes de responsividade para dispositivos móveis


## [1.0.2] - 2026-04-30

### Changed
- Adicionada data de referência da parcela na lista de compras

## [1.0.0] - 2026-04-30

### Added
- Dashboard financeiro completo
- CRUD de faturas, cartões, metas e compras
- Gráfico com histórico e projeção simplificada