export function renderSlide(slide) {
  if (!slide) return '<div class="slide-empty">No slide to display</div>';

  switch (slide.type) {
    case 'title':
      return renderTitle(slide);
    case 'bullet':
      return renderBullet(slide);
    case 'code':
      return renderCode(slide);
    case 'image':
      return renderImage(slide);
    default:
      return `<div class="slide slide-unknown">Unknown slide type: ${escapeHtml(slide.type)}</div>`;
  }
}

function escapeHtml(text) {
  if (typeof text !== 'string') return String(text);
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function renderTitle(slide) {
  const content = typeof slide.content === 'string' ? slide.content : '';
  return `
    <div class="slide slide-title">
      <h1>${escapeHtml(content)}</h1>
    </div>
  `;
}

function renderBullet(slide) {
  const items = Array.isArray(slide.content) ? slide.content : [slide.content];
  const listItems = items.map(item => `<li>${escapeHtml(String(item))}</li>`).join('');
  return `
    <div class="slide slide-bullet">
      <ul>${listItems}</ul>
    </div>
  `;
}

function renderCode(slide) {
  const content = typeof slide.content === 'string' ? slide.content : '';
  return `
    <div class="slide slide-code">
      <pre><code>${escapeHtml(content)}</code></pre>
    </div>
  `;
}

function renderImage(slide) {
  let src = '';
  let caption = '';
  let alt = '';

  if (typeof slide.content === 'string') {
    src = slide.content;
  } else if (slide.content && typeof slide.content === 'object') {
    src = slide.content.src || '';
    caption = slide.content.caption || '';
    alt = slide.content.alt || caption || '';
  }

  const captionHtml = caption
    ? `<figcaption class="slide-caption">${escapeHtml(caption)}</figcaption>`
    : '';

  return `
    <div class="slide slide-image">
      <figure>
        <img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" />
        ${captionHtml}
      </figure>
    </div>
  `;
}

export function getSlideTypeLabel(type) {
  const labels = { title: 'Title', bullet: 'Bullet', code: 'Code', image: 'Image' };
  return labels[type] || type;
}
