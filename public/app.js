const form = document.querySelector('#campaign-form');
const statusElement = document.querySelector('#status');
const generateButton = document.querySelector('#generate-button');
const textResults = document.querySelector('#text-results');
const copyActions = document.querySelector('#copy-actions');
const imageResult = document.querySelector('#image-result');
const previewOffer = document.querySelector('#preview-offer');

let campaignText = null;
let generatedImageUrl = null;

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const values = Object.fromEntries(new FormData(form));
  campaignText = null;
  generatedImageUrl = null;
  generateButton.disabled = true;
  copyActions.hidden = true;
  statusElement.textContent = 'Gerando textos e imagem...';

  previewOffer.textContent = `${values.product} por ${values.price}, ${values.validity}.`;

  try {
    const textResponse = await fetch('/api/generate-text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values)
    });

    const textData = await textResponse.json();
    if (!textResponse.ok) throw new Error(textData.error || 'Não foi possível gerar os textos.');

    campaignText = textData;
    renderTexts(textData);
    copyActions.hidden = false;

    const imageResponse = await fetch('/api/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: textData.title,
        brief: values
      })
    });

    if (!imageResponse.ok) {
      const imageError = await imageResponse.json().catch(() => ({ error: 'Não foi possível gerar a imagem.' }));
      throw new Error(imageError.error);
    }

    const imageBlob = await imageResponse.blob();
    generatedImageUrl = URL.createObjectURL(imageBlob);
    renderImage(generatedImageUrl);
    statusElement.textContent = 'Campanha gerada com sucesso.';
  } catch (error) {
    statusElement.textContent = error.message;
  } finally {
    generateButton.disabled = false;
  }
});

function renderTexts(text) {
  textResults.innerHTML = `
    <div class="text-block"><strong>Título</strong><p>${escapeHtml(text.title)}</p></div>
    <div class="text-block"><strong>Texto principal</strong><p>${escapeHtml(text.mainText)}</p></div>
    <div class="text-block"><strong>Legenda</strong><p>${escapeHtml(text.caption)}</p></div>
  `;
}

function renderImage(url) {
  imageResult.innerHTML = `
    <img src="${url}" alt="Imagem gerada para a campanha fictícia do Café Ipê">
    <button class="download" type="button" id="download-image">Baixar imagem</button>
  `;

  document.querySelector('#download-image').addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = url;
    link.download = 'campanha-cafe-ipe.png';
    link.click();
  });
}

copyActions.addEventListener('click', async (event) => {
  const field = event.target.dataset.copy;
  if (!field || !campaignText) return;

  try {
    await navigator.clipboard.writeText(campaignText[field]);
    statusElement.textContent = 'Texto copiado para a área de transferência.';
  } catch (_error) {
    statusElement.textContent = 'Não foi possível copiar. Selecione o texto manualmente.';
  }
});

document.querySelector('#demo-cta').addEventListener('click', () => {
  statusElement.textContent = 'Este CTA é apenas demonstrativo e não abre nenhum canal de contato.';
});

function escapeHtml(value) {
  const element = document.createElement('div');
  element.textContent = value || '';
  return element.innerHTML;
}
