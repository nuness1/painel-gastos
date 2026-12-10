# Painel de Controle de Gastos

Painel web para registrar e acompanhar gastos pessoais. Os gastos são digitados no próprio painel, salvos em um arquivo Excel e exibidos em tabela e gráficos interativos.

![Aba Registrar](docs/registrar.png)
![Aba Gráficos](docs/graficos.png)

## Funcionalidades

- Cadastro de gastos (descrição, valor, categoria e data) salvos em um arquivo Excel
- Tabela com busca, filtros por categoria e mês, e ordenação por coluna
- Gráficos por categoria e evolução mensal
- Limite mensal de gastos com barra de progresso
- Tema claro e escuro
- Layout responsivo

## Tecnologias

- **Back-end:** Python, Flask, pandas, openpyxl
- **Front-end:** HTML, CSS e JavaScript
- **Gráficos:** Chart.js

## Como rodar ?

1. Clone o repositório e entre na pasta:

git clone https://github.com/SEU_USUARIO/painel-gastos.git
cd painel-gastos

2. Crie e ative o ambiente virtual:

python -m venv venv
venv\Scripts\activate

3. Instale as dependências:

pip install -r backend/requirements.txt

4. Inicie o servidor:

python backend/app.py

5. Abra no navegador: http://127.0.0.1:5000

O arquivo `data/gastos.xlsx` é criado automaticamente no primeiro gasto cadastrado. Para testar com dados de exemplo, copie `docs/gastos-exemplo.xlsx` para a pasta `data` com o nome `gastos.xlsx`.

## Estrutura do projeto

```
backend/    servidor Flask e funções do Excel
frontend/   página, estilos e JavaScript
data/       arquivo gastos.xlsx (não vai para o GitHub)
docs/       prints e planilha de exemplo
```

## Melhorias futuras

- Trocar o Excel por um banco de dados (SQLite ou PostgreSQL)
- Adicionar login, para cada usuário ter seus próprios gastos