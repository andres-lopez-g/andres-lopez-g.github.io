import es from './cv.es.json';
import en from './cv.en.json';

export type CV = typeof es;

export const cvs: Record<'es' | 'en', CV> = {
  es: es as CV,
  en: en as CV
};
