// Pages Function: geração de textos pela Workers AI.
export async function onRequestPost(context) {
  try {
    const brief = await context.request.json();

    const requiredFields = ['brand', 'product', 'price', 'validity'];
    const missing = requiredFields.filter((field) => !brief[field]?.trim());
    if (missing.length) {
      return jsonResponse({ error: 'Preencha marca, produto, preço e validade.' }, 400);
    }

    if (!context.env?.AI) {
      return jsonResponse({
        error: 'O binding AI ainda não foi configurado no Cloudflare ou no Wrangler local.'
      }, 503);
    }

    const textModel = context.env.TEXT_MODEL;
    if (!textModel) {
      return jsonResponse({
        error: 'Configure a variável TEXT_MODEL com o ID confirmado na documentação oficial do modelo.'
      }, 503);
    }

    // Não há um formato fixado aqui: o formato de entrada e saída depende do modelo escolhido.
    // Consulte a documentação atual de Workers AI e ajuste somente esta chamada.
    return jsonResponse({
      error: 'Integração pendente: confira o formato atual do modelo escolhido antes de chamar context.env.AI.run().',
      model: textModel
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
