import { getState, setState, subscribe } from '../modules/store.js';
import { saveLesson } from '../modules/storage.js';

let _callbacks = {};
let _container = null;

export function initEditor(container, callbacks = {}) {
  _callbacks = callbacks;
  _container = container;
  if (!container) return;

  render();

  subscribe((state, prevState) => {
    if (state.ui.editorOpen !== prevState?.ui.editorOpen) {
      render();
    }
  });
}

function render() {
  if (!_container) return;
  const state = getState();

  if (!state.ui.editorOpen) {
    _container.innerHTML = '';
    _container.classList.add('hidden');
    return;
  }

  _container.classList.remove('hidden');
  _container.innerHTML = `
    <div class="editor-header">
      <h3>✏️ Lesson Editor</h3>
      <button id="btn-close-editor" class="btn-icon" title="Close">×</button>
    </div>
    <div class="editor-form">
      <div class="form-group">
        <label>Title</label>
        <input type="text" id="edit-title" placeholder="e.g. JavaScript Basics" />
      </div>
      <div class="form-group">
        <label>Topic</label>
        <select id="edit-topic">
          <option value="code">Code</option>
          <option value="math">Math</option>
          <option value="chemistry">Chemistry</option>
        </select>
      </div>
      <div class="form-group">
        <label>Slides (JSON)</label>
        <textarea id="edit-slides" rows="14" placeholder='[
  { "type": "title", "content": "Hello World" },
  { "type": "bullet", "content": ["Point 1", "Point 2"] },
  { "type": "code", "content": "console.log(&#39;hi&#39;);" },
  { "type": "image", "content": "https://picsum.photos/800/450" },
  { "type": "image", "content": { "src": "https://picsum.photos/800/450", "caption": "A beautiful photo", "alt": "Landscape" } }
]'></textarea>
        <span class="form-hint">Types: title, bullet, code, image. For image: content can be a URL string or { src, caption, alt }</span>
      </div>
      <div class="editor-actions">
        <button id="btn-preview" class="btn-secondary">Preview</button>
        <button id="btn-save" class="btn-primary">Save to Library</button>
        <button id="btn-export" class="btn-secondary">Export JSON</button>
      </div>
      <div id="editor-message" class="editor-message hidden"></div>
    </div>
  `;

  attachListeners();
}

function attachListeners() {
  const btnClose = _container.querySelector('#btn-close-editor');
  const btnSave = _container.querySelector('#btn-save');
  const btnExport = _container.querySelector('#btn-export');
  const btnPreview = _container.querySelector('#btn-preview');

  if (btnClose) {
    btnClose.addEventListener('click', () => {
      setState({ ui: { ...getState().ui, editorOpen: false } });
    });
  }

  if (btnSave) btnSave.addEventListener('click', handleSave);
  if (btnExport) btnExport.addEventListener('click', handleExport);
  if (btnPreview) btnPreview.addEventListener('click', handlePreview);
}

function getFormData() {
  const title = _container.querySelector('#edit-title').value.trim();
  const topic = _container.querySelector('#edit-topic').value;
  const slidesRaw = _container.querySelector('#edit-slides').value.trim();
  return { title, topic, slidesRaw };
}

function parseSlides(slidesRaw) {
  try {
    const parsed = JSON.parse(slidesRaw || '[]');
    if (!Array.isArray(parsed)) throw new Error('Slides must be an array');
    parsed.forEach((slide, i) => {
      if (!slide.type) throw new Error(`Slide ${i + 1} missing type`);
      if (!['title', 'bullet', 'code', 'image'].includes(slide.type)) {
        throw new Error(`Slide ${i + 1} invalid type: ${slide.type}`);
      }
      if (slide.content === undefined) throw new Error(`Slide ${i + 1} missing content`);
      if (slide.type === 'image') {
        const src = typeof slide.content === 'string' ? slide.content : slide.content?.src;
        if (!src || typeof src !== 'string') throw new Error(`Slide ${i + 1} image missing valid src`);
      }
    });
    return parsed;
  } catch (e) {
    throw new Error(`Invalid JSON: ${e.message}`);
  }
}

function handleSave() {
  const { title, topic, slidesRaw } = getFormData();
  const msgEl = _container.querySelector('#editor-message');

  if (!title) {
    showMessage(msgEl, 'Title is required', 'error');
    return;
  }

  try {
    const slides = parseSlides(slidesRaw);
    const lesson = {
      id: 'lesson-' + Date.now(),
      title,
      topic,
      slides
    };

    saveLesson(lesson);

    if (_callbacks.onSave) {
      _callbacks.onSave(lesson);
    }

    showMessage(msgEl, '✅ Saved successfully!', 'success');
    clearForm();
  } catch (e) {
    showMessage(msgEl, e.message, 'error');
  }
}

function handleExport() {
  const { title, topic, slidesRaw } = getFormData();
  const msgEl = _container.querySelector('#editor-message');

  if (!title) {
    showMessage(msgEl, 'Title is required to export', 'error');
    return;
  }

  try {
    const slides = parseSlides(slidesRaw);
    const lesson = { id: 'lesson-' + Date.now(), title, topic, slides };
    const blob = new Blob([JSON.stringify(lesson, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);

    if (_callbacks.onExport) {
      _callbacks.onExport(lesson);
    }
    showMessage(msgEl, '✅ Exported!', 'success');
  } catch (e) {
    showMessage(msgEl, e.message, 'error');
  }
}

function handlePreview() {
  const { slidesRaw } = getFormData();
  const msgEl = _container.querySelector('#editor-message');

  try {
    const slides = parseSlides(slidesRaw);
    showMessage(msgEl, `${slides.length} slides parsed successfully`, 'success');
  } catch (e) {
    showMessage(msgEl, e.message, 'error');
  }
}

function showMessage(el, message, type) {
  el.textContent = message;
  el.classList.remove('hidden', 'success', 'error');
  el.classList.add(type);

  if (type === 'success') {
    setTimeout(() => el.classList.add('hidden'), 3000);
  }
}

function clearForm() {
  const titleInput = _container.querySelector('#edit-title');
  const slidesInput = _container.querySelector('#edit-slides');
  if (titleInput) titleInput.value = '';
  if (slidesInput) slidesInput.value = '';
}
