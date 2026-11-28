// Pages Function: geração de imagem pela Workers AI.
export async function onRequestPost(context) {
  let data;

  try {
    data = await context.request.json();
  } catch (_error) {
    return jsonResponse({ error: 'O JSON enviado é inválido.' }, 400);
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return jsonResponse({ error: 'Envie um prompt visual em formato JSON.' }, 400);
  }

  const visualPrompt = data.visualPrompt;
  if (typeof visualPrompt !== 'string' || !visualPrompt.trim()) {
    return jsonResponse({ error: 'Informe o prompt visual da imagem.' }, 400);
  }

  if (visualPrompt.length > 500) {
    return jsonResponse({ error: 'O prompt visual não pode exceder 500 caracteres.' }, 400);
  }

  if (!context.env?.AI) {
    return jsonResponse({ error: 'O serviço de IA não está disponível no momento.' }, 503);
  }

  const configuredImageModel = context.env.IMAGE_MODEL;
  const imageModel = normalizeModelId(configuredImageModel) || '@cf/black-forest-labs/flux-1-schnell';
  if (!imageModel) {
    return jsonResponse({ error: 'O serviço de imagens não está configurado.' }, 503);
  }

  let response;
  let lastError;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      response = await runWithTimeout(
        context.env.AI.run(imageModel, {
          prompt: visualPrompt.trim(),
          steps: 4
        }),
        60_000
      );
      lastError = null;
      break;
    } catch (error) {
      lastError = error;
      if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 1_500));
    }
  }

  if (!response) {
    console.error('Erro Workers AI imagem:', lastError?.message || 'Falha sem detalhe');
    if (lastError?.message === 'AI_REQUEST_TIMEOUT') {
      return jsonResponse({
        error: 'A geração da imagem demorou mais que o esperado. Tente novamente.'
      }, 504);
    }

    return jsonResponse({
      error: 'Não foi possível gerar a imagem. Confira o modelo e a cota da conta Cloudflare.',
      detalhe: typeof lastError?.message === 'string' ? lastError.message : undefined
    }, 502);
  }

  try {
    const extracted = await extractImage(response);
    if (!extracted.bytes.length) {
      return jsonResponse({ error: 'A IA retornou uma imagem inválida. Tente novamente.' }, 502);
    }

    return new Response(extracted.bytes, {
      status: 200,
      headers: {
        'Content-Type': extracted.mimeType,
        'Cache-Control': 'no-store'
      }
    });
  } catch (error) {
    console.error('Erro Workers AI imagem:', error?.message || String(error));
    if (error?.message === 'AI_REQUEST_TIMEOUT') {
      return jsonResponse({
        error: 'A geração da imagem demorou mais que o esperado. Tente novamente.'
      }, 504);
    }

    return jsonResponse({
      error: 'Não foi possível gerar a imagem. Confira o modelo e a cota da conta Cloudflare.',
      detalhe: typeof error?.message === 'string' ? error.message : undefined
    }, 502);
  }
}

function runWithTimeout(promise, milliseconds) {
  let timeoutId;
  const timeout = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error('AI_REQUEST_TIMEOUT')), milliseconds);
  });

  return Promise.race([promise, timeout]).finally(() => clearTimeout(timeoutId));
}

async function extractImage(response) {
  if (typeof response?.image === 'string') {
    const bytes = base64ToBytes(response.image);
    return { bytes, mimeType: detectMimeType(bytes) };
  }

  if (response instanceof Uint8Array) {
    return { bytes: response, mimeType: detectMimeType(response) };
  }

  if (response instanceof ReadableStream) {
    const bytes = new Uint8Array(await new Response(response).arrayBuffer());
    return { bytes, mimeType: detectMimeType(bytes) };
  }

  return { bytes: new Uint8Array(), mimeType: 'application/octet-stream' };
}

function detectMimeType(bytes) {
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xd8) return 'image/jpeg';
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 12)).includes('WEBP')) return 'image/webp';
  return 'application/octet-stream';
}

function base64ToBytes(base64) {
  try {
    const normalized = base64.replace(/^data:image\/[^;]+;base64,/, '').replace(/\s/g, '');
    const binary = atob(normalized);
    const bytes = new Uint8Array(binary.length);

    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }

    return bytes;
  } catch (_error) {
    return new Uint8Array();
  }
}

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}

function normalizeModelId(value) {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/^['"]|['"]$/g, '');
}
