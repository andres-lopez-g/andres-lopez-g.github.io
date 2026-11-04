export type MailLang = 'es' | 'en';

const SUBJECTS = {
  es: 'Solicitud de hoja de vida — Andrés Julián López',
  en: 'CV request — Andrés Julián López'
} as const;

const BODIES = {
  es: 'Hola Andrés,\n\nMe gustaría recibir tu hoja de vida para una oportunidad. ¿Podrías enviármela?\n\nGracias.',
  en: 'Hi Andrés,\n\nI would like to receive your CV for an opportunity. Could you send it to me?\n\nThank you.'
} as const;

export function cvRequestMailto(email: string, lang: MailLang): string {
  return `mailto:${email}?subject=${encodeURIComponent(SUBJECTS[lang])}&body=${encodeURIComponent(BODIES[lang])}`;
}
