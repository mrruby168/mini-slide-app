const STORAGE_KEY = 'mini-slide-app-lessons';

export function saveLesson(lesson) {
  const lessons = loadLessons();
  const existingIndex = lessons.findIndex(l => l.id === lesson.id);
  if (existingIndex >= 0) {
    lessons[existingIndex] = lesson;
  } else {
    lessons.push(lesson);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lessons));
  return lessons;
}

export function loadLessons() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to load lessons from localStorage', e);
    return [];
  }
}

export function deleteLesson(id) {
  const lessons = loadLessons().filter(l => l.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lessons));
  return lessons;
}
