# 🛢️ Agente de Análise de Óleo Motor

Diagnóstico preditivo de motores via análise de laudos PDF, com plano de ação automático gerado por IA (Claude).

## Stack

- **Frontend + API**: Next.js 14 (App Router, TypeScript)
- **IA**: Anthropic Claude (chave inserida pelo usuário na interface)
- **Banco de dados**: PostgreSQL via Prisma
- **Deploy**: Docker / Easypanel

---

## Deploy no Easypanel

### 1. Criar o projeto

No painel do Easypanel, clique em **"Create Project"** e dê um nome (ex: `oil-agent`).

### 2. Adicionar serviço de banco de dados

- Clique em **"Add Service"** → **"Postgres"**
- Nome: `db`
- Anote a senha gerada (ou defina uma)

### 3. Adicionar serviço da aplicação

- Clique em **"Add Service"** → **"App"**
- Nome: `app`
- **Source**: GitHub (conecte seu repositório) ou **Docker Image**
- **Build**: Dockerfile (automático)

### 4. Configurar variável de ambiente

Na aba **"Environment"** do serviço `app`, adicione:

```
DATABASE_URL=postgresql://postgres:SUA_SENHA@db:5432/oilanalysis
```

> Substitua `SUA_SENHA` pela senha definida no serviço Postgres.
> O hostname `db` é o nome do serviço interno do Easypanel.

### 5. Deploy

Clique em **"Deploy"**. O entrypoint do container roda automaticamente:
```
prisma migrate deploy && node server.js
```

### 6. Acessar

Acesse o domínio gerado pelo Easypanel. Na primeira visita, um modal pedirá a chave de API Anthropic (`sk-ant-...`).

A chave é salva apenas no `sessionStorage` do navegador — nunca no servidor.

---

## Desenvolvimento local

```bash
# 1. Instalar dependências
npm install

# 2. Configurar .env
cp .env.example .env
# Edite DATABASE_URL com sua conexão Postgres local

# 3. Criar banco
npx prisma migrate dev

# 4. Rodar
npm run dev
```

Acesse: http://localhost:3000

---

## Estrutura do projeto

```
oil-agent/
├── app/
│   ├── api/
│   │   ├── analyze/route.ts      # POST: recebe PDF, chama Claude, salva no banco
│   │   └── reports/
│   │       ├── route.ts           # GET: lista histórico
│   │       └── [id]/route.ts      # GET/DELETE: laudo individual
│   ├── reports/
│   │   ├── page.tsx               # Página de histórico
│   │   └── [id]/page.tsx          # Visualização de laudo salvo
│   ├── layout.tsx
│   ├── page.tsx                   # Upload + modal de chave API
│   └── globals.css
├── components/
│   └── ResultView.tsx             # Componente de resultado (parâmetros, diagnóstico, plano)
├── lib/
│   ├── prisma.ts                  # Singleton do Prisma Client
│   └── prompt.ts                  # System prompt do agente
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── Dockerfile
├── docker-entrypoint.sh
├── easypanel.yml
└── next.config.js
```

---

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `DATABASE_URL` | ✅ | Connection string PostgreSQL |

> A chave Anthropic **não** é uma variável de ambiente — o usuário a insere na interface.
