// Ferramentas dos testes que valem com a política de segurança de conteúdo ligada (10.7.2). A página bloqueia
// <style> e imagens data:, e os testes não desligam a política: usam meios que ela não alcança.

/** Folha de estilo do teste, depois das da página, como um <style> no fim. Devolve a função que a retira. */
export async function addStyle(page, css) {
  const sheet = await page.evaluateHandle((text) => {
    const own = new CSSStyleSheet();
    own.replaceSync(text);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, own];
    return own;
  }, css);
  return () => sheet.evaluate((own) => { document.adoptedStyleSheets = [...document.adoptedStyleSheets].filter((s) => s !== own); });
}
