# AutoBox Parts & Service — Frontend

Aplicação web para apoiar a operação de uma oficina: consulta de peças e estoque, visualização de clientes e veículos, acompanhamento de ordens de serviço e registro de vendas no balcão.

O frontend é uma SPA (Single-Page Application) desenvolvida em React e TypeScript. Por padrão, consome a API Spring Boot em `http://localhost:8081/api`; também pode ser executado isoladamente com dados simulados.

## Índice

- [Tecnologias e pré-requisitos](#tecnologias-e-pré-requisitos)
- [Executar a aplicação](#executar-a-aplicação)
- [Configuração do frontend](#configuração-do-frontend)
- [Telas e rotas](#telas-e-rotas)
- [Integração com a API](#integração-com-a-api)
- [Autenticação e sessão](#autenticação-e-sessão)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Comandos disponíveis](#comandos-disponíveis)
- [Dados de demonstração](#dados-de-demonstração)
- [Solução de problemas](#solução-de-problemas)

## Tecnologias e pré-requisitos

### Frontend

- Node.js 18 ou superior e npm
- React 18
- TypeScript 5
- Vite 5
- React Router 6
- Axios

### Backend (modo API)

- JDK 21
- MySQL 8 ou superior
- API do repositório `AutoBox-Parts-Service`, configurada para iniciar na porta `8081`

O frontend e o backend podem ser iniciados em terminais separados. O backend também contém um Maven Wrapper (`mvnw.cmd`), então não é necessário instalar Maven globalmente.

## Executar a aplicação

### 1. Configurar e iniciar o backend

No PowerShell, a partir da pasta do frontend:

```powershell
Set-Location ..\AutoBox-Parts-Service
.\mvnw.cmd spring-boot:run
```

Por padrão, o backend usa o banco `autobox_service` em `localhost:3306`, usuário `root` e senha vazia. Crie o banco antes de iniciar, se ainda não existir:

```sql
CREATE DATABASE autobox_service;
```

Para usar outra configuração, defina as variáveis antes de iniciar o backend:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/autobox_service"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "sua_senha"
.\mvnw.cmd spring-boot:run
```

Quando iniciado, a API fica disponível em `http://localhost:8081`.

### 2. Instalar dependências e iniciar o frontend

Abra outro terminal PowerShell na pasta deste repositório:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

O Vite informa o endereço local no terminal; a configuração padrão é `http://localhost:5173`.

> Se já existir um arquivo `.env`, revise-o em vez de sobrescrevê-lo. Variáveis `VITE_*` são lidas quando o Vite inicia: reinicie `npm run dev` depois de alterá-las.

## Configuração do frontend

As variáveis são definidas no arquivo `.env` na raiz:

| Variável | Padrão | Descrição |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8081/api` | URL base da API, incluindo o prefixo `/api`. |
| `VITE_USE_MOCK` | `false` | Quando `true`, usa dados em memória de `src/mocks/mockDb.ts` e não precisa do backend. |

Exemplo para conectar à API:

```dotenv
VITE_API_URL=http://localhost:8081/api
VITE_USE_MOCK=false
```

Exemplo para abrir somente o frontend, sem API:

```dotenv
VITE_USE_MOCK=true
```

No modo mock, o login de demonstração é `admin@autobox.com` com senha `123456`.

## Telas e rotas

As rotas de trabalho exigem sessão no frontend; sem sessão, a aplicação direciona para `/login`.

| Rota | Tela | O que oferece |
|---|---|---|
| `/login` | Acesso | Autenticação pela API ou pelo usuário de demonstração no modo mock. |
| `/` | Painel | Resumo de ordens em andamento, peças cadastradas e itens abaixo do estoque mínimo. |
| `/pecas` | Catálogo de peças | Busca por nome, SKU ou aplicação e filtro de estoque baixo. |
| `/clientes` | Clientes e veículos | Lista clientes e seus veículos associados, incluindo placa, ano e quilometragem. |
| `/ordens-servico` | Ordens de serviço | Lista as OS disponíveis e seus status. |
| `/ordens-servico/:id` | Detalhe da OS | Exibe cliente, veículo, problema, itens, valores, ações de status e inclusão de peças. |
| `/vendas` | Venda no balcão | Monta carrinho, limita quantidades ao estoque e registra a venda. |

### Regras principais das telas

- O painel conta como abertas as ordens que não estejam `CONCLUIDA` ou `CANCELADA`.
- Uma peça é considerada com estoque baixo quando `quantidadeEstoque <= estoqueMinimo`.
- A tela de clientes combina as respostas de `/clientes` e `/veiculos` pelo vínculo do cliente.
- Adicionar uma peça a uma OS ou registrar uma venda baixa o estoque no backend.
- Cancelar uma OS com peças vinculadas devolve essas unidades ao estoque.
- A tela de venda exibe um resumo com os itens e o total retornado pela API.

### Status de ordem de serviço

Os status usados pelo frontend são os mesmos do backend:

| Status | Significado |
|---|---|
| `ABERTA` | Ordem recém-aberta. |
| `EM_ANDAMENTO` | Serviço em execução. |
| `AGUARDANDO_PECA` | Serviço aguardando peça. |
| `CONCLUIDA` | Serviço concluído; estado final. |
| `CANCELADA` | Ordem cancelada; estado final. |

Transições exibidas na tela:

- `ABERTA` → `EM_ANDAMENTO`, `AGUARDANDO_PECA` ou `CANCELADA`
- `EM_ANDAMENTO` → `AGUARDANDO_PECA`, `CONCLUIDA` ou `CANCELADA`
- `AGUARDANDO_PECA` → `EM_ANDAMENTO` ou `CANCELADA`
- `CONCLUIDA` e `CANCELADA` não possuem próximas etapas

Peças não podem ser adicionadas a OS concluídas ou canceladas.

## Integração com a API

O Axios é configurado em `src/services/api.ts`. A URL base é `VITE_API_URL`; um interceptor anexa o token disponível como `Authorization: Bearer ...`. Respostas `401` limpam a sessão local. Mensagens de erro da API são apresentadas nas telas.

### Endpoints consumidos

| Método | Endpoint | Uso no frontend |
|---|---|---|
| `POST` | `/api/auth/login` | Envia `{ "email": "...", "senha": "..." }` e recebe token e usuário. |
| `GET` | `/api/pecas` | Lista peças; busca e filtro de estoque baixo são aplicados no frontend. |
| `GET` | `/api/clientes` | Lista os clientes. |
| `GET` | `/api/veiculos` | Lista veículos com o cliente associado. |
| `GET` | `/api/ordens-servico` | Lista ordens. |
| `GET` | `/api/ordens-servico/{id}` | Carrega o detalhe de uma ordem. |
| `POST` | `/api/ordens-servico/{id}/pecas` | Envia `{ "pecaId": 1, "quantidade": 1 }`. |
| `PATCH` | `/api/ordens-servico/{id}/status` | Envia `{ "status": "EM_ANDAMENTO" }`. |
| `POST` | `/api/vendas` | Envia cliente opcional e itens `{ "pecaId": 1, "quantidade": 1 }`. |

As rotas de cliente e veículo na interface são de consulta; cadastro e edição desses registros não fazem parte das telas atuais do frontend.

### CORS

O backend permite, em desenvolvimento, as origens `http://localhost:5173`, `http://localhost:3000` e `http://localhost:4200`. Se o frontend for iniciado em outra origem, ela precisa ser autorizada na configuração CORS do backend.

### Autenticação — observação para desenvolvimento

O frontend guarda usuário e token em `localStorage` e usa esses dados para controlar a navegação entre telas. Na configuração atual do backend, o token retornado é um placeholder (`sem-token-configurado`) e as requisições da API estão permitidas sem autenticação. Portanto, essa implementação serve para demonstração e desenvolvimento, não representa autenticação/autorização pronta para produção.

## Estrutura do projeto

```text
src/
├── components/
│   ├── layout/       # Layout principal e navegação lateral
│   └── ui/           # Componentes reutilizáveis de interface
├── features/
│   ├── auth/         # Login, contexto e serviço de autenticação
│   ├── clients/      # Consulta de clientes e veículos
│   ├── dashboard/    # Indicadores da oficina
│   ├── parts/        # Catálogo e serviço de peças
│   ├── sales/        # Carrinho e registro de vendas
│   └── work-orders/  # Lista, detalhe e transições de OS
├── mocks/            # Dados e operações simulados
├── routes/           # Rotas e proteção de navegação
├── services/         # Cliente HTTP e configuração da API
├── types/            # Tipos do domínio e paginação
├── App.tsx
├── main.tsx
├── styles.css
└── utils.ts
```

Cada funcionalidade mantém seu serviço de acesso a dados junto da tela correspondente. Os serviços escolhem entre API real e `mockDb` conforme `VITE_USE_MOCK`.

## Comandos disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento Vite. |
| `npm run build` | Executa a verificação de tipos TypeScript e gera a versão de produção em `dist/`. |
| `npm run preview` | Serve localmente a versão já compilada em `dist/`. |

Não há comando de testes automatizados configurado no `package.json` atualmente.

## Dados de demonstração

No modo mock, os dados ficam em memória e são definidos em `src/mocks/mockDb.ts`; alterações feitas nesse modo não são persistidas após recarregar a aplicação.

No modo API, os dados vêm do banco configurado no backend. O backend possui uma carga inicial fictícia para usuário administrador, clientes, veículos e peças ausentes. Ordens de serviço e vendas são criadas pelas respectivas rotas da API; o frontend atual não oferece formulário para criar clientes, veículos ou ordens.

## Solução de problemas

### A tela mostra “Erro ao comunicar com o servidor”

1. Confirme se o backend está em execução e se `http://localhost:8081/api/pecas` responde.
2. Confira `VITE_API_URL` no `.env`.
3. Confirme se `VITE_USE_MOCK=false` quando quiser usar a API.
4. Reinicie o Vite depois de mudar variáveis de ambiente.
5. No navegador, abra **F12 → Rede → Fetch/XHR**, recarregue a página e confira a URL, o status HTTP e a resposta da chamada com erro.
6. Para erro de CORS, confira a origem do frontend e a lista de origens permitidas no backend.

### A API responde `200`, mas a lista está vazia

Uma resposta `[]` indica que a conexão funcionou, mas não há registros daquele tipo no banco. Verifique a configuração do banco e a carga inicial do backend.

### Não consigo entrar

- Modo mock: use `admin@autobox.com` / `123456`.
- Modo API: confirme que o backend está conectado ao banco e que o usuário de demonstração foi carregado.
- Ao alternar entre modo mock e API, saia e entre novamente para atualizar a sessão guardada no navegador.
