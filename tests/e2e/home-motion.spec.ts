import { expect, test, type Page } from '@playwright/test';

// Home motion foundation: split text, delays, stagger, ignite. Runs against the build
// with content fixtures (DSC_FIXTURES=1), like home.spec.ts.

async function skipLoader(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('dsc-loader', '1'));
}

test.describe('home split text with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('letters show at once and screen readers get each heading once', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Eight reasons to start.' })).toBeAttached();
    await expect(page.getByRole('heading', { name: 'Join', exact: true })).toBeAttached();

    // The animated spans are hidden from assistive tech; the copy is exposed once.
    for (const id of ['#why-title', '#join-title']) {
      await expect(page.locator(`${id} [data-reveal='chars']`).first()).toHaveAttribute(
        'aria-hidden',
        'true',
      );
      await expect(page.locator(`${id} .visually-hidden`)).toHaveCount(1);
    }

    // Final state, no motion: every letter is visible and nothing is ignited.
    const hidden = await page.evaluate(
      () =>
        [...document.querySelectorAll<HTMLElement>('.ch')].filter((c) => {
          const s = getComputedStyle(c);
          return s.opacity !== '1' || s.transform !== 'none';
        }).length,
    );
    expect(hidden).toBe(0);
    const igniting = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('[data-ignite]')].map(
        (el) => getComputedStyle(el).animationName,
      ),
    );
    expect(igniting.length).toBeGreaterThan(0);
    expect(igniting.every((n) => n === 'none')).toBe(true);
  });

  test('the hero lead is readable text, word reveal included', async ({ page }) => {
    await page.goto('/');
    const lead = page.locator('#home .lead');
    await expect(lead).toContainText('A student club at BINUS University');
    await expect(lead.locator('[data-reveal="chars"]')).toHaveAttribute('data-split', 'words');
    await expect(page.locator('#home .sub')).toBeVisible();
  });
});

test.describe('home split text with motion', () => {
  test('delays are set from the markup and never hide the text for good', async ({ page }) => {
    await skipLoader(page);
    await page.goto('/');

    const lead = page.locator('#home .lead [data-reveal="chars"]');
    expect(
      await lead.evaluate((el) => (el as HTMLElement).style.getPropertyValue('--rv-delay')),
    ).toBe('200ms');
    expect(
      await lead.evaluate((el) => (el as HTMLElement).style.getPropertyValue('--rv-step')),
    ).toBe('45ms');
    // Delay and all, the lead settles and every word ends up fully visible.
    await expect(lead).toHaveAttribute('data-settled', '', { timeout: 8000 });
    const words = lead.locator('.ch');
    expect(await words.count()).toBeGreaterThan(5);
    for (const i of [0, (await words.count()) - 1]) {
      await expect(words.nth(i)).toHaveCSS('opacity', '1');
    }
    await expect(page.locator('#home .cycle')).toHaveAttribute('data-settled', '', {
      timeout: 8000,
    });
    await expect(page.locator('#home .cycle')).toHaveCSS('opacity', '1');
  });

  test('why-join title types in and ignites; rows enter one after another', async ({ page }) => {
    await skipLoader(page);
    await page.goto('/');
    await page.locator('#why-title').scrollIntoViewIfNeeded();
    await page.locator('#why-join .row').first().scrollIntoViewIfNeeded();

    const second = page.locator('#why-title [data-ignite]');
    await expect(second).toHaveAttribute('data-in', '');
    await expect(second).toHaveAttribute('data-settled', '', { timeout: 8000 });
    const last = second.locator('.ch').last();
    await expect(last).toHaveCSS('opacity', '1');

    // Stagger: rows that scroll in together get 70ms more each.
    const delays = await page
      .locator('#why-join .row')
      .evaluateAll((rows) =>
        rows
          .filter((r) => r.hasAttribute('data-in'))
          .map((r) => parseInt((r as HTMLElement).style.getPropertyValue('--rv-delay') || '0', 10)),
      );
    expect(delays.length).toBeGreaterThan(0);
    for (const d of delays) expect(d % 70).toBe(0);
    await expect(page.locator('#why-join .row').first()).toHaveCSS('opacity', '1', {
      timeout: 8000,
    });
  });

  test('footer letters rise and then rest in place', async ({ page }) => {
    await skipLoader(page);
    await page.goto('/');
    await page.locator('.site-footer').scrollIntoViewIfNeeded();
    const word = page.locator('.site-footer .word [data-reveal="chars"]');
    await expect(word).toHaveAttribute('data-settled', '', { timeout: 8000 });
    await expect(word.locator('.ch').last()).toHaveCSS('opacity', '1');
  });
});

// Pinned events scene (03): a stage for the current event and an index of the lineup.
// Everything fits between the fixed header and the bottom of the screen, even with
// a very long event title, and every title on screen gets the whole title or ends in "…".
const LONG_TITLE =
  'Rumpun Day of Penalaran 2026: EVOLVE – Empowering Growth, Vision, Opportunities, Leadership Value, and Excellence';

for (const size of [
  { width: 1366, height: 768 },
  { width: 1920, height: 900 },
  { width: 1280, height: 560 },
]) {
  test(`home events scene fits a ${size.width}x${size.height} screen`, async ({ page }) => {
    await skipLoader(page);
    await page.setViewportSize(size);
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/pins/);

    await page.evaluate((long) => {
      for (const el of document.querySelectorAll('#events .title a, #events .row-title')) {
        el.textContent = long;
      }
    }, LONG_TITLE);
    await page.evaluate(() => {
      const s = document.getElementById('events')!;
      const top = s.getBoundingClientRect().top + scrollY;
      scrollTo(0, top + (s.offsetHeight - innerHeight) / 2);
    });
    await expect(page.locator('#events .sticky')).toHaveCSS('position', 'sticky');

    const box = await page.evaluate(() => {
      const r = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
      const lines = (sel: string) =>
        [...document.querySelectorAll<HTMLElement>(sel)].map(
          (t) => t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight),
        );
      return {
        header: r('.site-header').bottom,
        head: r('#events .head').top,
        stage: r('#events [data-card][data-on]').bottom,
        side: r('#events .side').bottom,
        titles: lines('#events [data-card][data-on] .title'),
        rows: lines('#events .row-title'),
      };
    });
    expect(box.head).toBeGreaterThanOrEqual(box.header);
    expect(box.stage).toBeLessThanOrEqual(size.height);
    expect(box.side).toBeLessThanOrEqual(size.height);
    for (const n of [...box.titles, ...box.rows]) expect(n).toBeLessThan(2.1);
  });
}

test('home events: an index row puts its event on the stage', async ({ page }) => {
  await skipLoader(page);
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');
  await page.locator('#events').scrollIntoViewIfNeeded();
  const slides = page.locator('#events [data-card]');
  await expect(slides.first()).toHaveAttribute('data-on', '');
  await page.locator('#events [data-ev-go="2"]').click();
  await expect(slides.nth(2)).toHaveAttribute('data-on', '');
  await expect(page.locator('#events [data-ev-go="2"]')).toHaveAttribute('aria-current', 'true');
  // Only the event on stage can be reached: the others are hidden, links included.
  await expect(slides.nth(2).getByRole('link')).toBeVisible();
  await expect(slides.first().getByRole('link')).toBeHidden();
});
