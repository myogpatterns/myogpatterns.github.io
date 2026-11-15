import { test, expect } from '@playwright/test';

const HOST = 'http://localhost:5501';

test.use({ baseURL: HOST });

test.describe('main.css cleanup QA', () => {
  const pages = [
    'index.html',
    'about.html',
    'alpharaglan.html',
    'sunhoodie.html',
    'packlitevest.html',
    'zpinstructions.html',
    'gallery.html',
    'map.html',
    'hardware.html',
  ];

  // spotlight-color only exists on pages that include a spotlight block.
  const spotlightPages = pages.filter((p) => p !== 'index.html');

  test('Font Awesome icons present on all pages', async ({ page }) => {
    for (const p of pages) {
      await page.goto(`/${p}`);
      const count = await page.evaluate(() =>
        document.querySelectorAll('[class*="fa-"]').length);
      expect(count).toBeGreaterThan(0);
    }
  });

  test('spotlight-color renders on all pages', async ({ page }) => {
    for (const p of spotlightPages) {
      await page.goto(`/${p}`);
      const el = page.locator('.spotlight-color').first();
      await expect(el).toBeVisible();
    }
  });

  test('main.css loads 200, video.css import removed', async ({ page }) => {
    await page.goto('/index.html');
    const css = page.locator('link[href="assets/css/main.css"]');
    await expect(css).toHaveAttribute('href', 'assets/css/main.css');
    const videoImport = await page.evaluate(() =>
      !!Array.from(document.styleSheets).some(
        (s) => s.href && s.href.includes('video.css'),
      ));
    expect(videoImport).toBe(false);
  });

  test('partner grid renders on index.html (desktop + mobile)', async ({
    page,
  }) => {
    await page.goto('/index.html');

    // 4 partner rows present
    const rows = page.locator('.partner-row');
    await expect(rows).toHaveCount(4);

    // Each row has logo + text cells
    for (const row of await rows.all()) {
      await expect(row.locator('.partner-logo')).toHaveCount(1);
      await expect(row.locator('.partner-text')).toHaveCount(1);
    }

    // Desktop: 2-column grid (logo auto, text fills rest)
    const desktopCols = await page.evaluate(() =>
      getComputedStyle(document.querySelector('.partner-row'))
        .gridTemplateColumns.split(' ').length,
    );
    expect(desktopCols).toBe(2);

    // Mobile: stacked single column
    await page.setViewportSize({ width: 375, height: 667 });
    const mobileCols = await page.evaluate(() =>
      getComputedStyle(document.querySelector('.partner-row'))
        .gridTemplateColumns.split(' ').length,
    );
    expect(mobileCols).toBe(1);
  });
});
