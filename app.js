import { getState, setState, subscribe } from './modules/store.js';
import { loadLibrary } from './modules/library_loader.js';
import { setLesson } from './modules/slide_engine.js';
import { loadLessons } from './modules/storage.js';

import { initLayout, getContainers } from './ui/ui_layout.js';
import { initSidebar } from './ui/ui_sidebar.js';
import { initViewer } from './ui/ui_viewer.js';
import { initEditor } from './ui/ui_editor.js';

async function bootstrap() {
  console.log('[App] Bootstrapping Mini Slide Learning App...');

  // 1. Layout skeleton
  initLayout();
  const containers = getContainers();

  // 2. Load lesson library (static + localStorage)
  await loadLibrary();
  const localLessons = loadLessons();
  setState({ lessons: localLessons });

  // 3. Mount UI modules with event wiring
  initSidebar(containers.sidebar, {
    onLessonSelect: (id) => {
      setLesson(id);
    }
  });

  initViewer(containers.viewer);

  initEditor(containers.editor, {
    onSave: (lesson) => {
      // Reload library to include new lesson in sidebar
      loadLibrary().then(() => {
        initSidebar(containers.sidebar, {
          onLessonSelect: (id) => setLesson(id)
        });
        // Auto-select newly created lesson
        setLesson(lesson.id);
      });
    },
    onExport: (lesson) => {
      console.log('[App] Exported lesson:', lesson.title);
    }
  });

  // 4. Global shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.key === 'n' || e.key === 'N') {
      setState({ ui: { ...getState().ui, editorOpen: true } });
    }
  });

  // 5. Handle window resize / fullscreen changes
  document.addEventListener('fullscreenchange', () => {
    document.body.classList.toggle('is-fullscreen', !!document.fullscreenElement);
  });

  console.log('[App] Ready. Press N to create a new lesson.');
}

bootstrap();
