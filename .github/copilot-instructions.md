# Instruções do projeto Vitrine Viva IA

## Produto

Vitrine Viva IA é uma aplicação didática de marketing digital para alunos iniciantes. O caso exemplo é o Café Ipê, que vende fatias de bolo de fubá por R$ 12 até domingo enquanto houver disponibilidade.

A aplicação gera textos de campanha, uma imagem e uma prévia de landing page. O botão demonstra apenas a ação “Ver detalhes da oferta fictícia”. Não deve abrir WhatsApp, telefone, endereço, e-mail, rede social ou qualquer canal externo.

## Arquitetura

- Frontend feito com HTML, CSS e JavaScript, sem framework e sem processo de build.
- Os arquivos do site ficam em `public/`.
- As Cloudflare Pages Functions ficam em `functions/api/`, na raiz do projeto.
- Os endpoints obrigatórios são `POST /api/generate-text` e `POST /api/generate-image`.
- As Functions acessam Workers AI somente pelo binding `context.env.AI`.
- Nenhum token, chave ou credencial pode existir no frontend.
- `TEXT_MODEL` e `IMAGE_MODEL` são variáveis de ambiente. Seus IDs reais não devem ser inventados: consulte a documentação oficial atual dos modelos.

## Limites de segurança

- Não exponha bindings, credenciais ou tokens no JavaScript do navegador.
- Valide campos e tipos recebidos pelas Pages Functions.
- Não registre dados pessoais ou conteúdo permanente.
- Retorne mensagens de erro claras e respostas HTTP adequadas.
- Use apenas chamadas HTTP necessárias para os dois endpoints.

## Fora do escopo

Não implementar:

- D1, R2 ou qualquer banco ou armazenamento permanente;
- Login ou autenticação de usuários;
- Pagamento;
- APIs ou endpoints do Instagram;
- Publicação automática;
- Agendamento em redes sociais;
- Integração com WhatsApp, telefone, endereço ou e-mail;
- Framework frontend ou processo de build;
- Chaves Cloudflare no navegador;

## Estilo de implementação

- Priorize código didático, curto e legível.
- Use comentários úteis para explicar a arquitetura, não comentários excessivos.
- O conteúdo exibido e gerado deve estar em português.
- Preserve a separação: interface em `public/` e servidor em `functions/`.
