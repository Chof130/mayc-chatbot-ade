# Chatbot Ademicon

Chatbot web para organizar contatos comerciais da Ademicon. O frontend conduz o atendimento em etapas e envia as respostas para um backend Express, que registra os leads em um banco SQLite local.

## Funcionalidades

- Interface de chat responsiva para desktop e dispositivos móveis.
- Fluxo guiado para identificar:
  - tipo de crédito;
  - valor da parcela mensal;
  - melhor horário para atendimento;
  - modalidade presencial ou online.
- Envio das informações para a API do projeto.
- Salvamento dos leads em SQLite.
- Resumo do atendimento e redirecionamento para o WhatsApp.
- Possibilidade de tentar novamente quando ocorre uma falha ao salvar.

## Tecnologias

- HTML5
- CSS3
- JavaScript
- Node.js
- Express
- SQLite, por meio de `better-sqlite3`
- dotenv

## Estrutura do projeto

```text
chat-bot/
├── assets/
│   └── ademicon-consultor.jpeg
├── backend/
│   ├── data/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── index.html
├── script.js
├── style.css
└── .gitignore
```

## Pré-requisitos

- Node.js 18 ou superior
- npm

## Instalação

No diretório do projeto, instale as dependências do backend:

```powershell
cd backend
npm install
```

Crie o arquivo de ambiente a partir do exemplo:

```powershell
Copy-Item .env.example .env
```

O arquivo `.env` aceita as seguintes variáveis:

```dotenv
PORT=3000
DATABASE_PATH=./data/leads.sqlite
```

- `PORT`: porta HTTP utilizada pelo servidor.
- `DATABASE_PATH`: caminho do banco SQLite. O diretório do banco é criado automaticamente.

## Executando o projeto

Dentro da pasta `backend`, execute:

```powershell
npm start
```

Em seguida, acesse:

```text
http://localhost:3000
```

As informações dos atendimentos são gravadas por padrão em `backend/data/leads.sqlite`.

## Endpoints da API

### Verificação de saúde

```http
GET /api/health
```

Exemplo de resposta:

```json
{
  "status": "ok"
}
```

### Cadastro de lead

```http
POST /api/leads
Content-Type: application/json
```

Corpo da requisição:

```json
{
  "credito": "Imóvel",
  "parcela": "R$ 800,00",
  "horario": "Manhã",
  "atendimento": "Online"
}
```

Resposta de sucesso:

```json
{
  "id": 1
}
```

Os quatro campos são obrigatórios, devem ser textos não vazios e têm limite de 120 caracteres.

## Dados armazenados

A tabela `leads` possui os campos:

- `id`
- `credito`
- `parcela`
- `horario`
- `atendimento`
- `created_at`

Os dados podem conter informações pessoais fornecidas pelos usuários. Recomenda-se proteger o banco de dados, definir uma política de retenção e seguir as exigências legais aplicáveis antes de usar o projeto em produção.
