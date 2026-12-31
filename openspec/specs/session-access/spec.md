# session-access Specification

## Purpose
Preservar o acesso por chave de cadastro e as sessões dos consumidores web e HTTP.

## Requirements

### Requirement: Cadastro restrito
O serviço SHALL manter chave, validações e limite de cadastro.

#### Scenario: Cadastro permitido
- **WHEN** POST /auth/register recebe email novo, password e registerKey válida
- **THEN** retorna 201 apenas com id e email e permite login com a senha

#### Scenario: Recusa
- **WHEN** a chave é inválida, ou com chave válida faltam credenciais ou o email já existe
- **THEN** retorna respectivamente 403, 400 ou 400 com error, sem criar usuário

#### Scenario: Limites
- **WHEN** a mesma origem por IP ultrapassa cinco cadastros em 15 minutos ou vinte chamadas somadas de login e logout em dez minutos
- **THEN** a operação limitada recebe 429 com error

### Requirement: Sessões compatíveis
O serviço SHALL aceitar sessões vigentes e restringir os dados ao titular.

#### Scenario: Login e saída
- **WHEN** POST /auth/login recebe email e password válidos
- **THEN** devolve 200 com message e token de um dia, cookie token HttpOnly de 12 horas (Secure/None sob HTTPS, Lax em HTTP local padrão); POST /auth/logout limpa o cookie e retorna message

#### Scenario: Credenciais e precedência
- **WHEN** o login falha ou GET /protected recebe cookie inválido mesmo com Bearer válido
- **THEN** retorna 401 com error no login e 401 textual na rota protegida

#### Scenario: Identidade
- **WHEN** apenas o Bearer válido é apresentado
- **THEN** GET /protected responde com message e userId e as consultas financeiras não incluem registros de terceiros

#### Scenario: Anônimo
- **WHEN** falta sessão ou ela expirou
- **THEN** as operações financeiras retornam 401 e GET / continua público com “API rodando 🚀”
