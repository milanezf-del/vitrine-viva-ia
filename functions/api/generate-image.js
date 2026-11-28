// Pages Function: geração de imagem pela Workers AI.
export async function onRequestPost(context) {
  try {
    const data = await context.request.json();

    if (!data?.brief?.brand || !data?.brief?.product) {
      return jsonResponse({ error: 'Envie o briefing completo da campanha.' }, 400);
    }

    if (!context.env?.AI) {
      return jsonResponse({
        error: 'O binding AI ainda não foi configurado no Cloudflare ou no Wrangler local.'
      }, 503);
    }

    const imageModel = context.env.IMAGE_MODEL;
    if (!imageModel) {
      return jsonResponse({
        error: 'Configure a variável IMAGE_MODEL com o ID confirmado na documentação oficial do modelo.'
      }, 503);
    }

    // Não há um formato fixado aqui: entrada, parâmetros e resposta dependem do modelo escolhido.
    // Consulte a documentação atual de Workers AI e ajuste somente esta chamada.
    return jsonResponse({
      error: 'Integração pendente: confira o formato atual do modelo escolhido antes de chamar context.env.AI.run().',
      model: imageModel
    }, 501);
  } catch (_error) {
    return jsonResponse({ error: 'O pedido enviado é inválido.' }, 400);
  }
}

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}
