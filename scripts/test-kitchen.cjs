const assert = require('node:assert/strict');
const handler = require('../api/kitchen');
process.env.PLAYWRIGHT_BROWSERS_PATH = require('path').resolve('node_modules/.cache/ms-playwright');
const {chromium} = require('@playwright/test');
(async()=>{
  for (const authorization of ['', 'Bearer '+'a'.repeat(64)]) {
    let code;
    await handler({headers:{authorization}}, {setHeader(){},status(n){code=n;return this},end(){}});
    assert.equal(code,401);
  }
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent('<form><select name="section"><option>Inne</option><option>Na Stole</option></select><label><textarea name="content">Wstęp</textarea></label></form>');
    await page.addScriptTag({content:require('fs').readFileSync('admin-article.js','utf8').split('\n(() => {').slice(-1).map(s=>'(() => {'+s)[0]});
    assert(await page.locator('details').isHidden());
    await page.selectOption('select','Na Stole');
    await page.click('summary');
    await page.locator('details textarea').nth(0).fill('200 g mąki');
    await page.locator('details textarea').nth(1).fill('Wymieszaj');
    await page.click('button');
    assert.equal(await page.inputValue('[name=content]'),'Wstęp\n\n## Przepis\n\n### Składniki\n- 200 g mąki\n\n### Przygotowanie\n- Wymieszaj');
  } finally {await browser.close();}
})();
