import { test, expect } from '@playwright/test';

// Skip the one-time intro so every test starts on an interactive page.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('skydrop-intro', '1'));
});

test('loads without console errors and defaults to English', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#heroTitle')).toContainText('Delivered');
  expect(errors).toEqual([]);
});

test('switches to German, remembers it and switches back', async ({ page }) => {
  await page.goto('/');
  await page.locator('#lang button[data-lang="de"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.locator('#heroTitle')).toContainText('Geliefert');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await page.locator('#lang button[data-lang="en"]').click();
  await expect(page.locator('#heroTitle')).toContainText('Delivered');
});

test('"Watch the film" opens a centered player that plays and closes', async ({ page }) => {
  await page.goto('/');
  await page.locator('.hero [data-film-open]').click();
  const dialog = page.locator('#filmModal');
  await expect(dialog).toBeVisible();
  const box = await dialog.boundingBox();
  const vp = page.viewportSize();
  expect(Math.abs(box.x + box.width / 2 - vp.width / 2)).toBeLessThan(4);
  expect(Math.abs(box.y + box.height / 2 - vp.height / 2)).toBeLessThan(40);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  // the dialog's close event fires asynchronously; wait for the player to settle
  await expect.poll(() => page.locator('#filmModal video').evaluate((v) => v.paused)).toBe(true);
});

test('gallery lightbox opens, browses and closes', async ({ page }) => {
  await page.goto('/#gallery');
  await page.locator('.g-item').nth(1).click();
  await expect(page.locator('#lightbox')).toHaveClass(/open/);
  const first = await page.locator('#lightbox figcaption').textContent();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#lightbox figcaption')).not.toHaveText(first ?? '');
  await page.keyboard.press('Escape');
  await expect(page.locator('#lightbox')).not.toHaveClass(/open/);
});

for (const lang of ['en', 'de']) {
  test(`no horizontal overflow (${lang})`, async ({ page }) => {
    await page.goto(`/?lang=${lang}`);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
