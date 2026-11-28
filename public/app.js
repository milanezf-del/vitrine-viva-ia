const form = document.querySelector('#campaign-form');
const statusElement = document.querySelector('#status');
const generateTextButton = document.querySelector('#generate-text-button');
const exampleButton = document.querySelector('#example-button');
const generateImageButton = document.querySelector('#generate-image-button');
const imageStatusElement = document.querySelector('#image-status');
const textResults = document.querySelector('#text-results');
const textCards = document.querySelector('#text-cards');
const imageResult = document.querySelector('#image-result');
const previewTitle = document.querySelector('#preview-title');
const previewProduct = document.querySelector('#preview-product');
const previewOffer = document.querySelector('#preview-offer');
const previewDescription = document.querySelector('#preview-description');

let campaignText = null;
let generatedImageUrl = null;

exampleButton.addEventListener('click', () => {
  const example = {
    businessName: 'Café Ipê',
    product: 'Bolo de laranja',
    description: 'Bolo de laranja feito no local e vendido em fatias.',
    price: 'R$ 12 por fatia',
    validity: 'Válido até domingo enquanto houver disponibilidade',
    audience: 'Pessoas que moram ou trabalham nas proximidades',
    tone: 'Acolhedor e simples',
    restrictions: 'Não afirmar que é sem glúten ou sem lactose.'
  };

  Object.entries(example).forEach(([name, value]) => {
    const field = form.elements.namedItem(name);
    if (field) field.value = value;
  });

  updatePreview();
  campaignText = null;
  generateImageButton.disabled = true;
  textCards.hidden = true;
  textResults.hidden = false;
  textResults.textContent = 'Os textos gerados aparecerão aqui.';
  clearGeneratedImage();
  statusElement.textContent = 'Exemplo Café Ipê preenchido. Confira os dados antes de gerar.';
});

form.addEventListener('input', () => {
  campaignText = null;
  generateImageButton.disabled = true;
  textCards.hidden = true;
  textResults.hidden = false;
  textResults.textContent = 'Os textos gerados aparecerão aqui.';
  imageStatusElement.textContent = '';
  clearGeneratedImage();
  updatePreview();
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const values = Object.fromEntries(new FormData(form));
  campaignText = null;
  generateTextButton.disabled = true;
  generateImageButton.disabled = true;
  textCards.hidden = true;
  textResults.hidden = false;
  textResults.textContent = 'Gerando os textos da campanha...';
  statusElement.textContent = 'A IA está preparando sugestões para revisão.';

  clearGeneratedImage();
  updatePreview();

  try {
    const response = await fetch('/api/generate-text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values)
    });

    const data = await readJsonResponse(response, 'Não foi possível gerar os textos.');

    const requiredFields = ['concept', 'headline', 'caption', 'story', 'landingText', 'visualPrompt'];
    if (!response.ok) {
      throw new Error(data.error || 'Não foi possível gerar os textos.');
    }
    if (!requiredFields.every((field) => typeof data[field] === 'string' && data[field].trim())) {
      throw new Error('Os textos vieram em um formato inesperado. Tente novamente.');
    }

    campaignText = data;
    renderTexts(data);
    textResults.hidden = true;
    textCards.hidden = false;
    generateImageButton.disabled = false;
    previewDescription.textContent = data.landingText;
    statusElement.textContent = 'Textos gerados. Revise todas as informações sugeridas.';
  } catch (error) {
    textResults.hidden = false;
    textResults.textContent = 'Não foi possível concluir esta etapa.';

    if (error instanceof TypeError && /fetch|connection|network/i.test(error.message)) {
      statusElement.textContent = 'O servidor local não está acessível em http://127.0.0.1:8799. Inicie o projeto com npm run dev.';
    } else {
      statusElement.textContent = error.message || 'Não foi possível gerar os textos. Tente novamente.';
    }
  } finally {
    generateTextButton.disabled = false;
  }
});

textCards.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-copy]');
  if (!button || !campaignText) return;

  const field = button.dataset.copy;
  try {
    await navigator.clipboard.writeText(campaignText[field]);
    statusElement.textContent = 'Texto copiado para a área de transferência.';
  } catch (_error) {
    statusElement.textContent = 'Não foi possível copiar automaticamente. Selecione o texto manualmente.';
  }
});

generateImageButton.addEventListener('click', async () => {
  if (!campaignText?.visualPrompt) {
    imageStatusElement.textContent = 'Gere os textos antes de pedir uma imagem.';
    return;
  }

  generateImageButton.disabled = true;
  imageStatusElement.textContent = 'Gerando a imagem...';

  try {
    const response = await fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visualPrompt: campaignText.visualPrompt })
    });

    if (!response.ok) {
      const data = await readJsonResponse(response, 'Não foi possível gerar a imagem.');
      throw new Error(data.error || 'Não foi possível gerar a imagem.');
    }

    const imageBlob = await response.blob();
    const validImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!imageBlob.size || !validImageTypes.includes(imageBlob.type)) {
      throw new Error('A imagem recebida está em um formato inesperado. Tente novamente.');
    }

    clearGeneratedImage();
    generatedImageUrl = URL.createObjectURL(imageBlob);
    renderImage(generatedImageUrl, imageBlob.type);
    imageStatusElement.textContent = 'Imagem gerada. Confira se ela representa bem os dados informados.';
  } catch (error) {
    clearGeneratedImage();
    imageStatusElement.textContent = error.message || 'Não foi possível gerar a imagem. Tente novamente.';
  } finally {
    generateImageButton.disabled = false;
  }
});

document.querySelector('#demo-cta').addEventListener('click', () => {
  statusElement.textContent = 'Este botão é apenas demonstrativo e não abre WhatsApp, telefone, endereço ou outro canal.';
});

function updatePreview() {
  const values = Object.fromEntries(new FormData(form));
  previewTitle.textContent = values.businessName?.trim() || 'Café Ipê';
  previewProduct.textContent = values.product?.trim() || 'Bolo de laranja';
  previewOffer.textContent = `${values.price?.trim() || 'R$ 12 por fatia'} — ${values.validity?.trim() || 'válido até domingo enquanto houver disponibilidade'}`;

  if (!campaignText?.landingText) {
    previewDescription.textContent = values.description?.trim() || 'Uma oferta simples para revisar antes de publicar.';
  }
}

function renderTexts(text) {
  document.querySelector('#concept-result').textContent = text.concept;
  document.querySelector('#headline-result').textContent = text.headline;
  document.querySelector('#caption-result').textContent = text.caption;
  document.querySelector('#story-result').textContent = text.story;
  document.querySelector('#landing-text-result').textContent = text.landingText;
}

function renderImage(url, mimeType = 'image/jpeg') {
  const image = document.createElement('img');
  image.src = url;
  image.alt = 'Imagem sugerida para a campanha fictícia';

  const extension = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
  const downloadButton = document.createElement('button');
  downloadButton.type = 'button';
  downloadButton.className = 'download';
  downloadButton.textContent = 'Baixar imagem';
  downloadButton.addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `campanha-cafe-ipe.${extension}`;
    link.click();
  });

  imageResult.replaceChildren(image, downloadButton);
}

function clearGeneratedImage() {
  if (generatedImageUrl) {
    URL.revokeObjectURL(generatedImageUrl);
    generatedImageUrl = null;
  }

  const emptyMessage = document.createElement('p');
  emptyMessage.className = 'empty-state';
  emptyMessage.textContent = 'A imagem gerada aparecerá aqui.';
  imageResult.replaceChildren(emptyMessage);
}

async function readJsonResponse(response, fallbackMessage) {
  try {
    return await response.json();
  } catch (_error) {
    return { error: fallbackMessage };
  }
}
