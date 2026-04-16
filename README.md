# Gonzaga Financas

Aplicativo mobile de controle financeiro pessoal feito com React Native e Expo para organizar receitas, despesas fixas e gastos variaveis do dia a dia de forma simples e direta.

## Sobre o projeto

O objetivo deste app e ajudar no controle real da vida financeira mensal, separando com clareza:

- quanto entra de salario
- quanto entra de vale alimentacao
- quais sao as despesas fixas
- quais sao os gastos variaveis do dia a dia
- quanto ainda sobra no fim do mes

O app foi pensado para uso rapido no celular, com foco em praticidade para lancar gastos como posto, padaria, mercado e outras pequenas despesas.

## Funcionalidades atuais

- resumo mensal com entradas, despesas fixas, despesas variaveis e saldo geral
- cadastro de receitas
- cadastro de despesas fixas
- cadastro de despesas variaveis
- separacao entre gastos pagos com dinheiro e gastos pagos com vale alimentacao
- edicao de lancamentos
- exclusao de lancamentos
- interface mobile simples e objetiva

## Estrutura do controle financeiro

O fluxo principal do app esta dividido em 4 areas:

### Resumo

Mostra a visao geral do mes com:

- total de entradas
- total de despesas fixas
- total de despesas variaveis
- saldo geral
- dinheiro restante
- vale alimentacao restante

### Receitas

Permite cadastrar:

- salario
- vale alimentacao
- renda extra

### Fixas

Area para contas recorrentes, como:

- aluguel
- internet
- energia
- assinaturas

### Variaveis

Area voltada para gastos do dia a dia, como:

- posto
- padaria
- mercado
- farmacia
- delivery

## Tecnologias utilizadas

- React Native
- Expo
- TypeScript

## Como rodar o projeto

### 1. Instalar as dependencias

```bash
npm install
```

### 2. Iniciar o projeto

```bash
npm run start
```

### 3. Rodar no dispositivo

Voce pode abrir o app com:

- Expo Go
- emulador Android
- navegador com `npm run web`

## Scripts disponiveis

```bash
npm run start
npm run android
npm run ios
npm run web
```

## Estado atual

Este projeto esta na primeira versao funcional do MVP.

Ja e possivel:

- cadastrar receitas
- cadastrar despesas fixas
- cadastrar despesas variaveis
- editar e excluir informacoes
- acompanhar o saldo do mes

## Proximos passos

- persistir os dados no dispositivo
- adicionar confirmacao antes de excluir itens
- separar a aplicacao em componentes e telas
- criar historico mensal
- adicionar filtros por categoria
- melhorar relatorios e graficos

## Autor

Desenvolvido por [Juan Gonzaga](https://github.com/JuanGonzaga).
