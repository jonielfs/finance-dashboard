# 💰 Finance Dashboard

Sistema de controle financeiro pessoal com foco em visualização de gastos, metas e acompanhamento de faturas de cartão.

---

## 🚀 Funcionalidades

* 📊 Dashboard com indicadores:

  * Gasto do mês
  * Média diária
  * Meta mensal
  * Parcelas futuras

* 💳 Gestão de cartões

* 🧾 Controle de faturas por mês

* 🎯 Definição de metas financeiras

* 🛒 Compras parceladas com geração automática de parcelas

* 📈 Gráfico com:

  * Totais mensais
  * Média móvel
  * Parcelas futuras
  * Linha de meta

* 🔐 Autenticação com JWT

* 🔑 Proteção de cadastro com chave (`REGISTER_KEY`)

---

## 🧱 Arquitetura

```
frontend/ → React (Vite)
backend/  → Node.js + Express
compose.yaml → PostgreSQL local (via Prisma)
```

---

## 🛠️ Stack

### Frontend

* TypeScript strict, React 19
* Vite
* Recharts

### Backend

* TypeScript strict, Node.js 24 LTS (24.15+)
* Express
* Prisma ORM 7 com adaptador PostgreSQL

### Banco de dados

* PostgreSQL

---

## 📂 Estrutura do projeto

```
backend/
  src/
    controllers/
    routes/
    services/
    middlewares/
  prisma/

frontend/
  src/
    components/
    pages/
    services/
```

---

## ▶️ Como rodar localmente

Use o terminal Bash do WSL com NVM e Docker Compose. O Docker roda apenas o
PostgreSQL; a API e o frontend rodam no WSL. Comece cada terminal na raiz do projeto.

### Primeira execução — terminal 1

O [arquivo de versão](.nvmrc) seleciona o Node 24 sem alterar o padrão global.
Se ainda não tiver essa versão, execute `nvm install` na raiz antes de continuar.

```bash
nvm use
node -v
docker compose up -d --wait postgres
```

O [Compose](compose.yaml) cria um banco local vazio com volume próprio.
Os dados da máquina anterior e do Supabase não são importados.

Crie as configurações locais **uma única vez**. Os comandos preservam arquivos
existentes. Se já houver um `.env`, confira se a URL aponta para o banco local
antes de inicializar o banco. Não use estas credenciais em produção.

```bash
if [ ! -e backend/.env ]; then
  cat > backend/.env <<EOF
DATABASE_URL=postgresql://finance:finance_dev@127.0.0.1:5432/finance_dashboard
JWT_SECRET=$(openssl rand -hex 32)
REGISTER_KEY=finance_local
PORT=3001
NODE_ENV=development
COOKIE_SECURE=false
EOF
fi

if [ ! -e frontend/.env ]; then
  cat > frontend/.env <<EOF
VITE_API_URL=http://localhost:3001
VITE_APP_VERSION=1.1.3
EOF
fi
```

Instale as dependências da API. Para banco local vazio ou com as cinco
migrations originais e sem compras, use a sequência abaixo. Para bases com
dados ou alterações manuais, leia [o procedimento de compatibilidade](backend/database/README.md)
antes de executar o deploy das migrations.

```bash
cd backend
npm ci
npx prisma migrate deploy
npm run dev
```

Abra [a API](http://localhost:3001). A resposta esperada é “API rodando 🚀”.
Deixe esse terminal aberto.

### Primeira execução — terminal 2

```bash
nvm use
cd frontend
npm ci
npm run dev
```

Abra [o dashboard](http://localhost:5173) ou a URL exibida pelo Vite.
Cadastre um usuário local com a chave `finance_local` (ou o valor de
`REGISTER_KEY` definido no backend) e faça login.

### Nas próximas vezes

**Terminal 1 — banco e API:**

```bash
nvm use
docker compose up -d --wait postgres
cd backend
npm run dev
```

**Terminal 2 — frontend:**

```bash
nvm use
cd frontend
npm run dev
```

Para encerrar, pressione Ctrl+C nos dois terminais. Na raiz, execute
`docker compose stop postgres` para parar o banco sem apagar os dados.

---

## Verificação

Com Node 24 e npm ci nos dois pacotes, execute em cada pasta: npm run build,
npm run typecheck, npm run lint, npm run format, npm test e npm audit.
Para checar também testes e configurações, rode npm run check:tools em cada
pasta após o build da API (a jornada importa o servidor compilado).
O build da UI não depende do código da API.

Na raiz, com Docker e a porta 43102 disponível:

```bash
npm --prefix backend run test:integration
bash backend/test/isolated.sh restrict
(cd frontend && npx playwright install chromium --only-shell)
npm --prefix backend run test:e2e
```

As suítes geram credenciais sintéticas e um banco descartável por execução.
As capturas ficam em frontend/test-results. Consulte o [workflow](.github/workflows/quality.yml).

## 🌐 Deploy

* Frontend: Vercel
* Backend: Render
* Banco: Supabase

Use Node 24.15.0 ou superior na linha 24 nos dois hosts (teste local: 24.22.2). Render, raiz backend: npm ci --include=dev
e npm run build, depois npm start. O build precisa da CLI e do compilador.
Configure DATABASE_URL, REGISTER_KEY e JWT_SECRET no runtime, preservando o
segredo vigente. Conferir PORT, NODE_ENV, COOKIE_SECURE, CORS_ORIGINS, TLS,
proxy de um salto e limite de conexões (até cinco por processo). Não anexar
DDL ao deploy. A API lê `connection_limit` na DATABASE_URL e aplica ao pool
do adaptador (1 a 5 por processo; padrão 5). Para manter uma conexão por
processo no Render, preservar `connection_limit=1`. O limite não configura TLS.
Vercel, raiz frontend: npm ci --include=dev, npm run build,
saída dist; definir VITE_API_URL e VITE_APP_VERSION no build.

A [configuração versionada da Vercel](frontend/vercel.json) seleciona Vite e publica
somente o build, não a pasta public. Conferir saída e versão efetiva do Node nos logs
de preview antes de promover. Não apontar testes de escrita para produção.

**Ensaio local de runtime:** após o build do backend, execute na raiz
`bash backend/test/isolated.sh runtime` (Docker e OpenSSL). Ele cria um PostgreSQL
descartável, testa certificado confiável e não confiável, concorrência, desligamento
com requisições em curso e compara o schema. Não usa credenciais hospedadas.

**Homologação:** usar banco separado, credenciais exclusivas e dados sintéticos.
Testar o Supavisor compartilhado em modo transação (6543), com validação TLS
completa e CA do projeto acessível ao processo. Conferir erros e reconexões sob
concorrência, orçamento de até cinco conexões por processo incluindo réplicas
sobrepostas, CORS com a origem exata, cookie HTTPS e fuso do processo.
O teste local direto não substitui este ensaio.

**Ordem de publicação:** antes de enviar à branch de produção, coordenar os
deploys automáticos de ambos os hosts. Não trocar o comando de start enquanto
o código antigo estiver ativo. Registrar versão, comandos e configurações de
retorno; validar a API nova com UI anterior antes de liberar o frontend.

Antes de promover: validar [persistência](backend/database/README.md), restauração,
sessões e latência em homologação. Publicar API antes da UI. Em divergência,
retornar UI e depois API aos artefatos e configurações anteriores; reconciliar
escritas recentes sem restaurar por cima da base ativa.

---

## 📊 Conceitos do sistema

* Os dados são baseados em **faturas mensais**
* Parcelas são projetadas para meses futuros
* A média exibida é uma **média móvel dos últimos meses**
* Nos 13 meses do gráfico, os cards usam o primeiro mês de referência (UTC) a partir do atual com fatura aberta ou fechada. Sem pendências nesse intervalo, usam o último mês inteiramente pago até o atual. Sem referência ou gasto positivo, os indicadores de gasto e meta ficam zerados.
* Em dezembro já pago, janeiro fechado (R$ 200) prevalece sobre fevereiro aberto (R$ 100). Ao quitar janeiro, fevereiro passa a valer. O gráfico mantém os dois meses.
* No mês escolhido, somam-se todos os cartões, inclusive os pagos: R$ 100 em aberto, R$ 200 fechados e R$ 300 pagos somam R$ 600. A média divide o gasto pelo dia local de hoje; o ideal divide o saldo não negativo da meta pelos dias restantes do mês local, com divisor mínimo de um.

---

## 🔐 Segurança

* Autenticação via JWT
* Senhas criptografadas com bcrypt
* Rotas protegidas por middleware
* Chave de registro (`REGISTER_KEY`)

---

## 🚧 Melhorias futuras

* Filtro por período
* Linha de "comprometido" (gastos + parcelas)
* Importação de dados externos
* Dashboard mais avançado
* Testes automatizados

---

## 📌 Versão

Versão atual: **2.0.1**

---

## 👨‍💻 Autor

Joniel Fernandes

---

## 🚧 Em futuras atualizações

* Incrementar versão aqui, nos package.json e na variável de ambiente do front
