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

// Pinned events scene (03): everything fits between the fixed header and the bottom of
// the screen, even with a very long event title.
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

    // The longest real title (Rumpun Day of Penalaran 2026) and then some.
    await page
      .locator('#events .title a')
      .last()
      .evaluate((a) => {
        a.textContent =
          'Rumpun Day of Penalaran 2026: EVOLVE – Empowering Growth, Vision, Opportunities, Leadership Value, and Excellence';
      });
    await page.evaluate(() => {
      const s = document.getElementById('events')!;
      const top = s.getBoundingClientRect().top + scrollY;
      scrollTo(0, top + (s.offsetHeight - innerHeight) / 2);
    });
    await expect(page.locator('#events .sticky')).toHaveCSS('position', 'sticky');

    const box = await page.evaluate(() => {
      const r = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
      const titles = [...document.querySelectorAll<HTMLElement>('#events .title')].map((t) => ({
        height: t.getBoundingClientRect().height,
        line: parseFloat(getComputedStyle(t).lineHeight),
      }));
      return {
        header: r('.site-header').bottom,
        head: r('#events .head').top,
        ctrl: r('#events .ctrl').bottom,
        titles,
      };
    });
    expect(box.head).toBeGreaterThanOrEqual(box.header);
    expect(box.ctrl).toBeLessThanOrEqual(size.height);
    for (const t of box.titles) expect(t.height).toBeLessThanOrEqual(t.line * 3 + 1);
  });
}
