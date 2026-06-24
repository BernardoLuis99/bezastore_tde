[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/PRDhkKs-)

# BezaStore TDE — Simulação de E-commerce

Projeto desenvolvido do zero para o Trabalho Individual de Programação Web — URI 2026/1.

## 1. O que o projeto faz

A aplicação simula um e-commerce completo com fluxo:

**Home → Busca/Listagem → Detalhe do Produto → Carrinho**

Também possui uma página administrativa para cadastro, edição e exclusão de produtos usando **Basic Auth**, além de rotas bônus de login, cadastro de cliente e carrinho persistido para usuário autenticado.

## 2. Tecnologias utilizadas

- **Node.js**
- **Express**
- **SQLite** como banco relacional
- **sqlite/sqlite3** para integração com o banco
- **bcryptjs** para criptografar senhas
- **jsonwebtoken** para autenticação por token JWT
- **swagger-ui-express** para documentação Swagger/OpenAPI
- **HTML, CSS e JavaScript puro** no front-end
- **LocalStorage** para carrinho no navegador

## 3. Como rodar

Abra o terminal na pasta do projeto e execute:

```bash
npm install
npm start
```

Ou, para rodar em modo desenvolvimento:

```bash
npm run dev
```

Depois acesse:

```text
http://localhost:3000
```

Swagger/OpenAPI:

```text
http://localhost:3000/api-docs
```

## 4. Usuário administrativo

As rotas de criação, edição e exclusão de produto usam **Basic Auth**.

Credenciais padrão:

```text
E-mail: admin@uri.com
Senha: 6388
```

Esses dados podem ser alterados por variáveis de ambiente:

```text
ADMIN_EMAIL=admin@uri.com
ADMIN_PASSWORD=6388
JWT_SECRET=sua_chave
PORT=3000
```

## 5. Estrutura de pastas

```text
bezastore_tde/
├── server.js
├── package.json
├── openapi.json
├── README.md
├── src/
│   ├── database.js
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   └── services/
├── public/
│   ├── index.html
│   ├── busca.html
│   ├── produto.html
│   ├── carrinho.html
│   ├── admin.html
│   ├── login.html
│   └── assets/
└── data/
```

## 6. Rotas principais da API

### GET /health

Verifica se a API está funcionando.

```bash
curl http://localhost:3000/health
```

### GET /search?query=&cat=&page=&limit=

Busca produtos por nome, descrição e atributos.

```bash
curl "http://localhost:3000/search?query=turbina&page=1&limit=8"
```

### GET /product/:id

Retorna detalhes de um produto.

```bash
curl http://localhost:3000/product/1
```

### POST /products

Cadastra produto. Rota autenticada com Basic Auth.

```bash
curl -X POST http://localhost:3000/products \
  -u admin@uri.com:6388 \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Wastegate 50mm",
    "category":"performance",
    "description":"Wastegate externa para controle de pressao em projetos turbo.",
    "price":899.90,
    "stock":8,
    "image":"/assets/img/default.svg",
    "color":"Preto",
    "size":"50 mm",
    "weight":"1.2 kg"
  }'
```

### DELETE /product/:id

Deleta um produto por ID. Rota autenticada com Basic Auth.

```bash
curl -X DELETE http://localhost:3000/product/1 -u admin@uri.com:6388
```

### PUT /product/:id

Edita um produto por ID. Rota autenticada com Basic Auth.

```bash
curl -X PUT http://localhost:3000/product/1 \
  -u admin@uri.com:6388 \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Wastegate 50mm",
    "category":"performance",
    "description":"Wastegate externa para controle de pressao em projetos turbo.",
    "price":899.90,
    "stock":8,
    "image":"/assets/img/default.svg",
    "color":"Preto",
    "size":"50 mm",
    "weight":"1.2 kg"
  }'
```

### POST /cart

Recebe itens do carrinho e retorna subtotal, frete, desconto e total.

```bash
curl -X POST http://localhost:3000/cart \
  -H "Content-Type: application/json" \
  -d '{
    "items":[{"productId":1,"qty":1},{"productId":2,"qty":2}],
    "couponCode":"URI10"
  }'
```

Regra implementada:

```text
freight = subtotal >= 200 ? 0 : 25
cupom URI10 = 10% de desconto
```

## 7. Rotas bônus

### POST /register

Cria cliente com senha criptografada.

### POST /login

Realiza login e retorna token JWT.

### GET /cart

Retorna carrinho persistido do usuário autenticado.

### PUT /cart/items

Adiciona/atualiza item no carrinho persistido.

### PUT /cart/items/:productId

Altera a quantidade de um item.

### DELETE /cart/items/:productId

Remove item do carrinho persistido.

### /admin

Página administrativa protegida por senha para cadastrar, editar e excluir produtos usando as rotas autenticadas.

## 8. O que explicar na apresentação

1. O projeto usa o modelo cliente-servidor: o front-end faz requisições HTTP para o back-end.
2. O back-end usa Express para criar as rotas REST.
3. O banco SQLite armazena produtos, usuários e itens de carrinho persistido.
4. A Home usa a API `/search` para exibir produtos em destaque.
5. A Busca usa query, categoria, página e limite.
6. A PDP usa `/product/:id` para buscar os dados completos do produto.
7. O Carrinho usa LocalStorage para guardar os itens no navegador e envia os itens para `/cart`, que recalcula preços atualizados no banco.
8. O frete é simulado: se o subtotal for maior ou igual a R$ 200, o frete é zero; caso contrário, é R$ 25.
9. O cupom `URI10` aplica 10% de desconto.
10. A criação, edição e exclusão de produtos exigem Basic Auth.
11. Login e cadastro usam bcrypt e JWT como recursos bônus.
12. A documentação da API está disponível em Swagger.

## 9. Deploy no Render

Configuração sugerida:

```text
Build Command: npm install
Start Command: npm start
```

Variáveis de ambiente:

```text
JWT_SECRET=sua_chave_segura
ADMIN_EMAIL=admin@uri.com
ADMIN_PASSWORD=6388
```

O servidor usa `process.env.PORT`, então o Render define a porta automaticamente.

## 10. Observações

O banco SQLite é criado automaticamente na primeira execução dentro da pasta `data`. Se quiser reiniciar os dados de teste, pare o servidor, apague `data/shop.sqlite` e rode o projeto novamente.
