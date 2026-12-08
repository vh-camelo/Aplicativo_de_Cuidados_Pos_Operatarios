
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.APP_URL || 'http://localhost:5173';
const out = path.resolve('capturas-cuidapos');

await mkdir(out, { recursive: true });

const browser = await chromium.launch({
  headless: true
});

try {
  const context = await browser.newContext({
    viewport: {
      width: 390,
      height: 844
    },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    locale: 'pt-BR',
    timezoneId: 'America/Fortaleza'
  });

  const page = await context.newPage();

  page.on('pageerror', e => console.error(e.message));

  // Função para capturar as páginas




async function shot(name) {
  const hasNavbar = [
    '/menu',
    '/dor',
    '/checklist',
    '/emergencia'
  ].includes(new URL(page.url()).pathname);

  let style;

  try {
    if (hasNavbar) {
      const navbar = page.locator(
        'nav[aria-label="Navegação principal"]'
      );

      await navbar.waitFor({ state: 'visible' });

      style = await page.addStyleTag({
        content: `
          nav[aria-label="Navegação principal"] {
            position: static !important;
            inset: auto !important;
            width: 100% !important;
            box-shadow: none !important;
          }

          div:has(+ nav[aria-label="Navegação principal"]) {
            padding-bottom: 0 !important;
            min-height: calc(100vh - 88px) !important;
          }
        `
      });

      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => window.scrollTo(0, 0));

      // Verifica o posicionamento antes da captura
      const layout = await navbar.evaluate(el => ({
        position: getComputedStyle(el).position,
        top: el.getBoundingClientRect().top,
        contentBottom:
          el.previousElementSibling?.getBoundingClientRect().bottom
      }));

      if (
        layout.position !== 'static' ||
        layout.top < layout.contentBottom - 1
      ) {
        throw new Error(
          'Navbar não está no final do conteúdo: ' +
          JSON.stringify(layout)
        );
      }
    }

    await page.screenshot({
      path: path.join(out, name + '.png'),
      fullPage: true,
      animations: 'disabled',
      timeout: 30000
    });

    console.log(name + '.png');

  } finally {
    if (style) {
      await style.evaluate(el => el.remove());
    }
  }
}


  // 01 - Tela de abertura
  await page.goto(base + '/', {
    waitUntil: 'domcontentloaded'
  });

  await page.getByText('Preparando seu aplicativo...').waitFor();

  await shot('01-splash-screen');

  // 02 - Cadastro pessoal
  await page.waitForURL('**/setup');
  await page.locator('#nome').waitFor();

  await shot('02-setup-dados');

  // Preenchimento do cadastro
  await page.locator('#nome').fill(
    'Paciente demonstração'
  );

  const date = new Date(
    Date.now() - 5 * 86400000
  ).toISOString().slice(0, 10);

  await page.locator('#dataCirurgia').fill(date);

  await page.locator('#tipoCirurgia').fill(
    'Cirurgia demonstrativa'
  );

  // Finaliza o cadastro
  await page.getByRole('button', {
    name: 'Finalizar cadastro'
  }).click();

  // 03 - Menu principal
  await page.waitForURL('**/menu');

  await page.getByText('Sua recuperação', {
    exact: true
  }).waitFor();

  await shot('03-menu');

  // Demais páginas do aplicativo
  const pages = [
    ['/cuidados', '04-cuidados'],
    ['/dor', '05-dor'],
    ['/checklist', '06-checklist'],
    ['/alertas', '07-alertas'],
    ['/emergencia', '08-emergencia']
  ];

  for (const [route, name] of pages) {
    await page.goto(base + route, {
      waitUntil: 'networkidle'
    });

    await page.waitForFunction(() =>
      document.querySelector('#root')?.innerText.trim().length > 0
    );

    if (new URL(page.url()).pathname !== route) {
      throw new Error(
        'Redirecionamento inesperado: ' + page.url()
      );
    }

    await shot(name);
  }

} finally {
  await browser.close();
}
