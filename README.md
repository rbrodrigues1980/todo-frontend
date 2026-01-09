# Todo App - Frontend Angular

Aplicação Angular para gerenciamento de tarefas (TO-DO) com autenticação JWT.

## Pré-requisitos

- Node.js (versão 16 ou superior)
- npm (geralmente vem com Node.js)
- Angular CLI 17+ (`npm install -g @angular/cli@17`)

## Instalação

1. Instale as dependências:
```bash
npm install
```

## Configuração

1. Configure a URL da API no arquivo `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000'  // Ajuste conforme necessário
};
```

## Executando a aplicação

Execute o servidor de desenvolvimento:
```bash
npm start
# ou
ng serve
```

A aplicação estará disponível em `http://localhost:4200`

## URLs da aplicação

- `/register` - Tela de cadastro de usuário
- `/login` - Tela de login
- `/tasks` - Lista de tarefas pendentes (requer autenticação)
- `/tasks/create` - Criar nova tarefa (requer autenticação)
- `/tasks/edit/:id` - Editar tarefa (requer autenticação)

## Estrutura do projeto

```
src/
├── app/
│   ├── core/
│   │   ├── auth/
│   │   │   ├── auth.service.ts
│   │   │   └── auth.guard.ts
│   │   ├── interceptors/
│   │   │   └── auth.interceptor.ts
│   │   └── storage/
│   │       └── storage.service.ts
│   ├── shared/
│   │   ├── components/
│   │   │   └── priority-badge/
│   │   └── models/
│   │       ├── login-request.model.ts
│   │       ├── login-response.model.ts
│   │       ├── register-request.model.ts
│   │       └── task.model.ts
│   ├── features/
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   └── register/
│   │   └── tasks/
│   │       ├── task-list/
│   │       └── tasks-api.service.ts
│   ├── app.component.ts
│   ├── app.module.ts
│   └── app-routing.module.ts
└── environments/
    ├── environment.ts
    └── environment.prod.ts
```

## Funcionalidades

### Autenticação
- Cadastro de usuário com validação
- Login com JWT
- Guard para proteger rotas
- Interceptor para anexar token nas requisições
- Logout automático em caso de 401

### Tarefas
- Criar nova tarefa com descrição e prioridade
- Editar tarefa existente (descrição e prioridade)
- Listagem de tarefas pendentes
- Marcar tarefa como concluída
- Exibição de prioridade (Alta/Média/Baixa)
- Estados de loading e empty state

## Endpoints da API

A aplicação consome os seguintes endpoints:

- `POST /auth/register` - Cadastro de usuário
- `POST /auth/login` - Login (retorna JWT)
- `POST /tasks` - Criar nova tarefa
- `GET /tasks/pending` - Lista tarefas pendentes
- `GET /tasks/:id` - Buscar tarefa por ID
- `PUT /tasks/:id` - Editar tarefa
- `PATCH /tasks/:id/done` - Marca tarefa como concluída

### Documentação dos Endpoints de Tarefas

#### GET /tasks/:id

Busca uma tarefa específica por ID. Retorna apenas tarefas que pertencem ao usuário autenticado.

**Response 200:**
```json
{
  "id": "uuid",
  "description": "Pagar conta",
  "priority": "Alta",
  "done": false,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

**Erros:**
- `401`: Não autenticado
- `404`: Tarefa não encontrada (ou tarefa pertence a outro usuário)

#### PUT /tasks/:id

Atualiza uma tarefa existente. Permite editar a descrição e/ou prioridade da tarefa.

**Request:**
```json
{
  "description": "Nova descrição da tarefa",
  "priority": "Média"
}
```

**Prioridades válidas:** `"Alta"`, `"Média"`, `"Baixa"`

**Response 200:**
```json
{
  "id": "uuid",
  "description": "Nova descrição da tarefa",
  "priority": "Média",
  "done": false,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

**Erros:**
- `400`: Erro de validação
- `401`: Não autenticado
- `404`: Tarefa não encontrada (ou tarefa pertence a outro usuário)

#### PATCH /tasks/:id/done

Marca uma tarefa como concluída. A operação é idempotente (pode ser chamada múltiplas vezes sem efeito colateral).

**Response 200:**
```json
{
  "id": "uuid",
  "description": "Pagar conta",
  "priority": "Alta",
  "done": true,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

**Erros:**
- `401`: Não autenticado
- `404`: Tarefa não encontrada (ou tarefa pertence a outro usuário)

## Configuração CORS no Backend

**IMPORTANTE**: O backend precisa estar configurado para permitir requisições CORS do frontend, incluindo o método `PATCH`.

### Erro Comum

Se você ver o erro:
```
Access to XMLHttpRequest blocked by CORS policy: Method PATCH is not allowed
```

Isso significa que o backend não está permitindo o método `PATCH` nas requisições CORS.

### Solução: Express.js com cors middleware

```javascript
const cors = require('cors');

app.use(cors({
  origin: 'http://localhost:4200',
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
```

### Solução: Express.js manual

```javascript
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:4200');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});
```

### Solução: NestJS

```typescript
app.enableCors({
  origin: 'http://localhost:4200',
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
});
```

### Pontos Importantes

1. **Método PATCH**: Deve estar incluído em `Access-Control-Allow-Methods`
2. **Headers**: `Content-Type` e `Authorization` devem estar em `Access-Control-Allow-Headers`
3. **Preflight**: O backend deve responder corretamente às requisições OPTIONS
4. **Origin**: Ajuste para a URL do seu frontend

## Validações

### Cadastro
- Nome: obrigatório, mínimo 2 caracteres
- E-mail: obrigatório, formato válido
- Senha: obrigatório, mínimo 6 caracteres

### Login
- E-mail: obrigatório, formato válido
- Senha: obrigatório

## Tecnologias

- Angular 17
- Reactive Forms
- HttpClientModule
- JWT Authentication
- CSS básico (sem frameworks)

## Desenvolvimento

Para build de produção:
```bash
ng build --configuration production
```

Os arquivos serão gerados em `dist/todo-frontend/`.

## Testes

### Executando os Testes

```bash
# Executar todos os testes
npm test

# Executar testes com cobertura
npm run test:coverage

# Executar testes em modo watch (desenvolvimento)
npm test -- --watch
```

Os relatórios de cobertura são gerados em `coverage/todo-frontend/` (HTML, LCOV e texto).

### Cobertura de Código

Thresholds configurados (em `karma.conf.js`):
- **Statements**: 80%
- **Branches**: 35% (cobertura de branches é mais difícil de atingir)
- **Functions**: 80%
- **Lines**: 80%

### Estrutura de Testes

Os testes seguem a mesma estrutura do código fonte:
- **Serviços**: StorageService, AuthService, TasksApiService
- **Guards**: AuthGuard
- **Interceptors**: AuthInterceptor
- **Componentes**: Register, Login, TaskList, CreateTask, EditTask

### Tecnologias de Teste

- **Jasmine**: Framework de testes
- **Karma**: Test runner
- **Angular Testing Utilities**: Utilitários do Angular
- **HttpClientTestingModule**: Mocks para requisições HTTP
- **RouterTestingModule**: Mocks para navegação

## Deploy na AWS

Esta seção descreve como publicar a aplicação na AWS, separando frontend estático do backend (API) e usando serviços padrão de mercado para uma solução simples, barata e escalável.

### Arquitetura Recomendada

#### 1. Frontend (Angular)

**Build do Angular:**
```bash
ng build --configuration production
```

**Hospedagem:**
- Hospedar os arquivos estáticos em **S3** (bucket privado ou público-controlado)
- Servir via **CloudFront** (CDN) na frente do S3
- **HTTPS** com ACM (AWS Certificate Manager)
- **Domínio** com Route 53
- (Opcional) Invalidation do CloudFront a cada deploy

✅ **Vantagem**: Barato, rápido e muito estável para SPA.

#### 2. Backend (Node/Express API)

**Opção A — ECS Fargate (Recomendado)**

- Containerizar a API com **Docker**
- Publicar a imagem no **ECR**
- Rodar no **ECS Fargate** atrás de um **Application Load Balancer (ALB)**
- **HTTPS** no ALB com ACM
- Variáveis de ambiente e segredos em **SSM Parameter Store** ou **Secrets Manager**
- Logs no **CloudWatch Logs**

**Banco de dados:**
- Para produção, migrar de SQLite para **RDS PostgreSQL** (ou MySQL)
- Ajustar o Prisma `DATABASE_URL` para apontar para o RDS
- Rodar migrations no deploy (`prisma migrate deploy`)

✅ **Vantagem**: Escalável, sem gerenciar servidor, padrão bem aceito.

**Opção B — Elastic Beanstalk (Alternativa mais rápida)**

- Backend no **Elastic Beanstalk** (Node) + **RDS**
- Frontend no **S3** + **CloudFront**

✅ **Vantagem**: Menos configuração; ainda fica bem apresentável.

#### 3. Rede e Segurança

**VPC Configuration:**
- Subnets públicas (ALB)
- Subnets privadas (serviço ECS + RDS)

**Security Groups:**
- ALB aceita 443 do mundo
- ECS aceita somente tráfego do ALB
- RDS aceita somente tráfego do ECS
- (Opcional) WAF no CloudFront/ALB

#### 4. CI/CD (Deploy Automático)

**GitHub Actions** (ou CodePipeline) para:
- Rodar testes
- Build do frontend → upload S3 + invalidation CloudFront
- Build do backend → push ECR → update ECS service (rolling deploy)
- Variáveis sensíveis fora do código (Secrets Manager/SSM)
