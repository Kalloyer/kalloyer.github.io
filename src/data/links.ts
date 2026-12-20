// Endereços por idioma que acompanham textos aprovados (CONTENT_* indica o href junto da
// chave). Ficam fora de src/i18n porque não são texto exibido.
import type { Lang } from '../i18n';

/** Currículo sanitizado de cada idioma (CONTENT_ARCHITECTURE 5.7; public/resume/). */
export const RESUME: Record<Lang, string> = {
  pt: '/resume/kalleu-ribeiro-pt-br.pdf',
  en: '/resume/kalleu-ribeiro-en-us.pdf',
};
