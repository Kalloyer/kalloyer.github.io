// Avisos de terceiros que acompanham o site publicado (P-09, 10.7.3): o build os copia por inteiro dos pacotes
// instalados e das fontes, então o arquivo nunca difere do que foi usado, e falha se uma licença faltar.
// O inventário completo do repositório, que inclui o que não é distribuído, fica em THIRD_PARTY_NOTICES.md.
import lucide from '../../node_modules/@lucide/astro/LICENSE?raw';
import tailwind from '../../node_modules/tailwindcss/LICENSE?raw';
import hanken from '../../public/fonts/hanken-grotesk/OFL.txt?raw';
import jetbrains from '../../public/fonts/jetbrains-mono/OFL.txt?raw';
import pkg from '../../package.json';

const version = pkg.dependencies;
const notices = [
  [`Lucide icons, including icons derived from Feather (@lucide/astro ${version['@lucide/astro']})`, 'Embedded as SVG in the HTML pages.', lucide],
  [`Tailwind CSS (${version.tailwindcss})`, 'Base styles included in /_astro/*.css.', tailwind],
  ['Hanken Grotesk', 'Font files in /fonts/hanken-grotesk/.', hanken],
  ['JetBrains Mono', 'Font files in /fonts/jetbrains-mono/.', jetbrains],
];
const rule = '='.repeat(78);

export const GET = () => {
  for (const [name, , text] of notices) {
    if (!/copyright/i.test(text)) throw new Error(`Avisos de terceiros: licença sem copyright (${name})`);
  }
  const body = [
    'THIRD-PARTY NOTICES\n\nThis site includes the third-party material listed below, each under its own license.\n',
    ...notices.map(([name, use, text]) => `${rule}\n${name}\n${use}\n${rule}\n\n${text.replace(/\r\n/g, '\n').trim()}\n`),
  ].join('\n');
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
