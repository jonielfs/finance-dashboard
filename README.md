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

* React
* Vite
* Recharts

### Backend

* Node.js
* Express
* Prisma ORM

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
antes de aplicar as migrations. Não use estas credenciais em produção.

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

Instale as dependências da API e aplique as migrations já versionadas:

```bash
cd backend
npm ci
npx prisma generate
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

## 🌐 Deploy

* Frontend: Vercel
* Backend: Render
* Banco: Supabase

---

## 📊 Conceitos do sistema

* Os dados são baseados em **faturas mensais**
* Parcelas são projetadas para meses futuros
* A média exibida é uma **média móvel dos últimos meses**
* O dashboard utiliza o **último mês com dados cadastrados como o mês atual**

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

Versão atual: **1.1.3**

---

## 👨‍💻 Autor

Joniel Fernandes

---

## 🚧 Em futuras atualizações

* Incrementar versão aqui, nos package.json e na variável de ambiente do front
