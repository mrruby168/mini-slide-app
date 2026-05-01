import { getState, setState } from './store.js';
import { getLessonById } from './library_loader.js';

export function setLesson(id) {
  const lesson = getLessonById(id);
  if (!lesson) {
    console.warn(`Lesson ${id} not found`);
    return;
  }
  setState({
    currentLessonId: id,
    currentSlideIndex: 0
  });
}

export function getCurrentSlide() {
  const state = getState();
  const lesson = getLessonById(state.currentLessonId);
  if (!lesson || !lesson.slides || lesson.slides.length === 0) {
    return null;
  }
  const index = Math.max(0, Math.min(state.currentSlideIndex, lesson.slides.length - 1));
  return {
    slide: lesson.slides[index],
    index,
    total: lesson.slides.length,
    lesson
  };
}

export function getCurrentLesson() {
  const state = getState();
  return getLessonById(state.currentLessonId);
}
