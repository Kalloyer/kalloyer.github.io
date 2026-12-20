// Dados bilíngues do site (estratégia A). Os textos vêm do conteúdo aprovado pelo
// proprietário, um arquivo por idioma e por seção, com as mesmas chaves nos dois.
// O build falha se a paridade entre os idiomas não for completa (AC-I1).
import { checkParity } from './parity.js';

type Section = Record<string, string>;
const files = import.meta.glob<Section>('./*/*.json', { eager: true, import: 'default' });

export type Lang = 'pt' | 'en';
const FOLDERS: Record<Lang, string> = { pt: 'pt-BR', en: 'en-US' };
export const LANG_TAG: Record<Lang, string> = { pt: 'pt-BR', en: 'en-US' };

const dicts: Record<string, Record<string, Section>> = {};
for (const [path, data] of Object.entries(files)) {
  const [, folder, section] = path.match(/^\.\/([^/]+)\/([^/]+)\.json$/) ?? [];
  if (!folder || !section) continue;
  (dicts[folder] ??= {})[section] = data;
}

const errors = checkParity(dicts);
if (errors.length) throw new Error(`i18n sem paridade entre idiomas:\n- ${errors.join('\n- ')}`);

/** Junta as seções de um idioma; a mesma chave em duas seções é erro de build. */
function flat(lang: Lang): Section {
  const out: Section = {};
  for (const [section, data] of Object.entries(dicts[FOLDERS[lang]] ?? {})) {
    for (const [key, value] of Object.entries(data)) {
      if (key in out) throw new Error(`i18n: chave "${key}" repetida (seção ${section}, ${FOLDERS[lang]})`);
      out[key] = value;
    }
  }
  return out;
}
const table: Record<Lang, Section> = { pt: flat('pt'), en: flat('en') };

/** Texto de uma chave num idioma; falha no build se a chave não existir. */
export function t(lang: Lang, key: string): string {
  const value = table[lang][key];
  if (value === undefined) throw new Error(`i18n: chave inexistente "${key}"`);
  return value;
}

/** Os dois textos de uma chave, para renderizar o par. */
export function pair(key: string): Record<Lang, string> {
  return { pt: t('pt', key), en: t('en', key) };
}
