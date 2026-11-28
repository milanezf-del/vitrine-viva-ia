# Vitrine Viva IA

Aplicação didática de marketing digital feita com HTML, CSS e JavaScript. O caso do Café Ipê gera textos de campanha, uma imagem e uma prévia de landing page fictícia.

## Estrutura

```text
public/                 Frontend estático
functions/api/          Pages Functions
.github/                Instruções para o GitHub Copilot
.dev.vars.example       Exemplo de variáveis locais
package.json            Comando de desenvolvimento
```

## Fluxo

1. O aluno preenche o briefing no navegador.
2. `app.js` envia os dados para `/api/generate-text`.
3. `/api/generate-text` chama Workers AI usando `context.env.AI`.
4. A aplicação envia o título e o briefing para `/api/generate-image`.
5. `/api/generate-image` chama Workers AI usando o mesmo binding.
6. Os textos podem ser copiados e a imagem pode ser baixada.

## Primeiro uso

Não execute com valores de modelo hipotéticos. Consulte a documentação oficial atual da Workers AI e confirme:

- o ID e o formato de entrada do modelo de texto;
- o ID e o formato de entrada e saída do modelo de imagem.

Crie uma cópia local das configurações:

```powers
Copy-Item .dev.vars.example .dev.vars
```

Depois, substitua os exemplos em `.dev.vars` pelos IDs oficiais confirmados. Nunca envie `.dev.vars` ao Git.

## Desenvolvimento local

Instale o projeto e execute o servidor local:

```powershell
npm install
npm run dev
```

O Wrangler deve servir `public/` e disponibilizar o binding local `AI`. Se o ambiente local exigir login para acessar Workers AI, use sua conta Cloudflare normalmente.

A página pode ser aberta no endereço informado pelo Wrangler, normalmente em `http://localhost:8788`.

## Cloudflare Pages

No painel do projeto Pages, configure:

- um binding de IA chamado `AI`;
- uma variável `TEXT_MODEL` com o ID confirmado do modelo de texto;
- uma variável `IMAGE_MODEL` com o ID confirmado do modelo de imagem.

No primeiro deploy, configure esses valores nos ambientes de produção e preview necessários.

## Limites

Este projeto não publica nem agenda conteúdo em redes sociais. O CTA é demonstrativo e não abre WhatsApp, telefone, endereço, e-mail ou perfil social. A primeira versão não usa D1, R2, login, pagamento ou integração com Instagram.
