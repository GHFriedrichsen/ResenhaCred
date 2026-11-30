# ResenhaCred

Site institucional da **ResenhaCred**, uma cooperativa de crédito rural fictícia especializada no setor leiteiro.
Foi feito para um trabalho escolar, com Astro.

## Páginas

| Rota         | O que é                                                   |
| ------------ | --------------------------------------------------------- |
| `/`          | Boas-vindas animada, que passa sozinha para `/inicio`     |
| `/inicio`    | Página institucional: sobre, diferenciais, como funciona e contato |
| `/entrar`    | Login e senha (para quem já tem cadastro)                 |
| `/cadastro`  | Nome, CPF, CEP, ramo, telefone, Gmail, login e senha      |
| `/objetivo`  | Qual o seu objetivo? Financiamento, crédito ou outro      |
| `/obrigado`  | Agradecimento final                                       |

Os formulários são só demonstração: **nenhum dado é enviado ou salvo**.
Só o primeiro nome e o objetivo ficam na sessão do navegador, para personalizar o agradecimento.

## Rodar no computador

```sh
npm install
npm run dev
```

Abre em http://localhost:4321.

## Publicar na Vercel

Importe o repositório na Vercel. Ela detecta o Astro sozinha: o build é `npm run build` e a saída fica em `dist/`.

## Grupo

- 09 Gabriel Ferreira de Almeida
- 22 Luiz Pablo
- 27 Marco Antônio
- 29 Maria Luiza
- 31 Rafael Friedrichsen
