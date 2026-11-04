export type Lang = 'es' | 'en';

export const homePaths: Record<Lang, string> = {
  es: '/',
  en: '/en/'
};

export const aboutPaths: Record<Lang, string> = {
  es: '/aboutme',
  en: '/en/aboutme'
};

export function getLang(pathname: string): Lang {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'es';
}

export function getHome(lang: Lang): string {
  return homePaths[lang];
}

export function getAbout(lang: Lang): string {
  return aboutPaths[lang];
}

export function getAlternateUrl(pathname: string): string {
  const lang = getLang(pathname);
  const isAbout = pathname.includes('aboutme');
  const next: Lang = lang === 'es' ? 'en' : 'es';
  return isAbout ? aboutPaths[next] : homePaths[next];
}
