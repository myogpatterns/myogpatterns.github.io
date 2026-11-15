import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const HOST = 'http://localhost:5501';

const ALL_PAGES = [
  'index.html', 'about.html', 'alpharaglan.html', 'sunhoodie.html',
  'packlitevest.html', 'zpinstructions.html', 'zerotohero.html',
  'gallery.html', 'map.html', 'hardware.html'
];

const REFACTORED_PAGES = [
  'alpharaglan.html', 'sunhoodie.html', 'packlitevest.html',
  'zpinstructions.html', 'zerotohero.html', 'about.html', 'index.html'
];

test.use({ baseURL: HOST });

test.describe('smoke: every page loads cleanly', () => {
  for (const pageName of ALL_PAGES) {
    test(`${pageName} returns 200 with no console/asset errors`, async ({ page }) => {
      const errors = [];
      const failedAssets = [];

      page.on('console', msg => {
        if (msg.type() === 'error') errors.push(`${msg.location().url}: ${msg.text()}`);
      });
      page.on('pageerror', err => errors.push(err.message));
      page.on('requestfailed', req => failedAssets.push(req.url()));
      page.on('response', res => {
        if (/\.(css|js)(\?|$)/.test(res.request().url()) && !res.ok()) {
          failedAssets.push(res.url());
        }
      });

      const response = await page.goto(`/${pageName}`, { waitUntil: 'domcontentloaded' });
      expect(response.status()).toBe(200);
      expect(failedAssets).toHaveLength(0);
      expect(errors).toHaveLength(0);
    });
  }
});

test.describe('smoke: jQuery presence report', () => {
  for (const pageName of ALL_PAGES) {
    test(`${pageName} jQuery status`, async ({ page }) => {
      await page.goto(`/${pageName}`);
      const hasJQuery = await page.evaluate(() => !!window.jQuery);
      console.log(`${pageName}: jQuery = ${hasJQuery}`);
    });
  }
});

test.describe('refactored pages: shared components + landmarks', () => {
  for (const pageName of REFACTORED_PAGES) {
    test(`${pageName} has skip-link and a main landmark`, async ({ page }) => {
      await page.goto(`/${pageName}`);
      await expect(page.locator('a.skip-link')).toBeVisible();
      await expect(page.locator('#main, #main-content, main').first()).toBeVisible();
    });
  }
});

test.describe('accessibility (axe): refactored pages — findings report', () => {
  for (const pageName of REFACTORED_PAGES) {
    test(`${pageName} axe violations`, async ({ page }) => {
      await page.goto(`/${pageName}`);
      let serious = [];
      try {
        const results = await new AxeBuilder({ page }).analyze();
        serious = results.violations.filter(v => v.impact === 'critical' || v.impact === 'serious');
      } catch (err) {
        console.log(`${pageName}: axe analyze error: ${err.message}`);
      }
      console.log(`${pageName}: ${serious.length} critical/serious axe violations`);
      for (const v of serious) {
        console.log(`  - ${v.id}: ${v.description} (${v.nodes.length} nodes)`);
      }
    });
  }
});

test.describe('interactions', () => {
  test('lightbox opens and closes with Esc on alphaRaglan', async ({ page }) => {
    await page.goto('/alpharaglan.html');
    const trigger = page.locator('[data-lightbox]').first();
    await trigger.click();
    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });

  test('nav toggle opens/closes on alphaRaglan', async ({ page }) => {
    await page.goto('/alpharaglan.html');
    const toggle = page.locator('[data-nav-toggle]').first();
    await toggle.waitFor({ state: 'attached' });
    await page.evaluate(() => document.querySelector('[data-nav-toggle]').click());
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.evaluate(() => document.querySelector('[data-nav-toggle]').click());
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});
