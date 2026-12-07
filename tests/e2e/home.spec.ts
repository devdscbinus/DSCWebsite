import { expect, test, type Page } from '@playwright/test';

// Home (Show level). Runs against the build with content fixtures (DSC_FIXTURES=1):
// published sample events (incl. an open Activist recruitment), one sample
// testimonial and four sample publications.

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

/** Skip the once-per-session loader, as a returning visitor would. */
async function skipLoader(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('dsc-loader', '1'));
}

test.describe('home', () => {
  test('hero: one h1, the cycling line in full for screen readers, join link', async ({ page }) => {
    const errors = collectErrors(page);
    await skipLoader(page);
    await page.goto('/');
    await expect(page).toHaveTitle('Data Science Club BINUS University');
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      'Data Science Club BINUS',
    );
    await expect(
      page.getByText('We learn, build, compete, connect and grow with data.'),
    ).toBeAttached();
    const join = page.locator('#home').getByRole('link', { name: /Join us now/ });
    await expect(join).toBeVisible();
    await expect(join).toHaveAttribute('rel', 'noopener noreferrer');
    expect(errors).toEqual([]);
  });

  test('sections come from content: numbers, events, benefits, recruitment, alumni', async ({
    page,
  }) => {
    await skipLoader(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Who we are' })).toBeAttached();
    await expect(page.locator('#numbers dt')).toContainText([
      'Founded',
      'Events',
      'Board members',
      'Campuses',
    ]);
    await expect(page.locator('#numbers dd').first()).toContainText('2022');
    // Recruitment events stay out of the featured strip.
    await expect(page.locator('#events [data-card]')).not.toHaveCount(0);
    await expect(page.locator('#events')).not.toContainText('Sample Activist Recruitment');
    await expect(page.locator('#why-join li')).toHaveCount(8);
    await expect(page.getByRole('heading', { name: 'Eight reasons to start.' })).toBeAttached();

    const recruitment = page.locator('#recruitment');
    await expect(recruitment.getByRole('heading', { name: 'Recruitment is open.' })).toBeAttached();
    await expect(recruitment.getByRole('link', { name: /Apply/ })).toHaveAttribute(
      'href',
      'https://forms.gle/sample-recruitment',
    );

    await expect(page.locator('#alumni')).toContainText('Sample Alumnus');
  });

  test('network: every node is a keyboard link with a real page behind it', async ({
    page,
    request,
  }) => {
    const errors = collectErrors(page);
    await skipLoader(page);
    await page.goto('/');
    const links = page.getByRole('navigation', { name: 'Explore DSC' }).getByRole('link');
    const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    expect(hrefs.length).toBeGreaterThan(4);
    expect(hrefs.length).toBeLessThanOrEqual(12);
    for (const prefix of ['/events/', '/team/', '/projects/', '/research/']) {
      expect(hrefs.some((h) => h.startsWith(prefix))).toBe(true);
    }
    for (const href of hrefs) {
      expect(href).toMatch(/^\/(events|team|projects|research)\/[a-z0-9-]+$/);
      expect((await request.get(href)).status()).toBe(200);
    }
    await links.first().focus();
    await expect(links.first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('network: the legend names the kinds and the hint fits the pointer', async ({
    page,
    isMobile,
  }) => {
    await skipLoader(page);
    await page.goto('/');
    await expect(page.locator('#home .legend')).toContainText('Events');
    await expect(page.locator('#home .legend')).toContainText('Projects');
    const hint = page.locator('#home .hint span:visible');
    await expect(hint).toHaveText(
      isMobile ? 'Tap a node to open.' : 'Hover a node to explore. Click anywhere else for sparks.',
    );
  });

  test('network: clicking empty hero space does not error', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Sparks are for fine pointers');
    const errors = collectErrors(page);
    await skipLoader(page);
    await page.goto('/');
    await page.mouse.click(300, 400);
    await page.waitForTimeout(300);
    await expect(page).toHaveURL(/\/$/);
    expect(errors).toEqual([]);
  });

  test('section dots link to every section', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Section dots show on wide screens only');
    await skipLoader(page);
    await page.goto('/');
    const dots = page.getByRole('navigation', { name: 'Sections' }).getByRole('link');
    for (const href of await dots.evaluateAll((as) => as.map((a) => a.getAttribute('href')))) {
      await expect(page.locator(href!)).toHaveCount(1);
    }
  });

  test('event track buttons move to the next card', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Pointer check on desktop');
    await skipLoader(page);
    await page.goto('/');
    await page.locator('#events').scrollIntoViewIfNeeded();
    const prev = page.getByRole('button', { name: 'Previous event' });
    await expect(prev).toBeDisabled();
    await page.getByRole('button', { name: 'Next event' }).click();
    await expect(page.locator('[data-ev-go]').nth(1)).toHaveAttribute('aria-current', 'true');
    await expect(prev).toBeEnabled();
  });

  test('loader plays on the first visit only, then lifts', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-loading', '');
    await expect(page.locator('[data-loader-count]')).toHaveText('100', { timeout: 5000 });
    await expect(page.locator('html')).not.toHaveAttribute('data-loading', '', {
      timeout: 5000,
    });
    await page.reload();
    await expect(page.locator('html')).not.toHaveAttribute('data-loading', '');
  });

  test('Dabby tells a fact when poked from the keyboard, announced politely', async ({ page }) => {
    await skipLoader(page);
    await page.goto('/');
    await page.locator('#numbers').scrollIntoViewIfNeeded();
    const dabby = page.getByRole('button', { name: 'Poke Dabby, the DSC mascot' });
    await expect(dabby).toBeVisible();
    // Keyboard: he keeps floating on wide screens, so a pointer click never sees him still.
    await dabby.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-said]')).toHaveText(/DSC started in 2022/);
  });
});

test.describe('home with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('no loader, no pins, every statement word lit, figures final', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/static/);
    await expect(page.locator('html')).not.toHaveAttribute('data-loading', '');
    await expect(page.locator('[data-loader]')).toBeHidden();
    // No pins: the statement section is only as tall as its content.
    const tall = await page
      .locator('#who-we-are')
      .evaluate((el) => (el as HTMLElement).offsetHeight > innerHeight * 1.5);
    expect(tall).toBe(false);
    const lit = page.locator('[data-words] .w');
    await expect(lit.first()).toHaveAttribute('data-lit', '');
    await expect(page.locator('#numbers [data-count-to]').first()).toHaveText('2022');
    // Dabby waits in his corner, not flying.
    await expect(page.locator('[data-home-dabby]')).not.toHaveAttribute('data-flying', '');
    expect(errors).toEqual([]);
  });

  test('network: drawn once, no hint or tip, links still open pages', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    const drawn = await page
      .locator('[data-home-network] canvas')
      .evaluate((c: HTMLCanvasElement) => {
        const data = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
        return data.some((v, i) => i % 4 === 3 && v > 0);
      });
    expect(drawn).toBe(true);
    await expect(page.locator('#home .hint')).toBeHidden();
    const link = page.getByRole('navigation', { name: 'Explore DSC' }).getByRole('link').first();
    const href = await link.getAttribute('href');
    await link.focus();
    await link.press('Enter');
    await expect(page).toHaveURL(new RegExp(`${href}/?$`));
    expect(errors).toEqual([]);
  });
});

test.describe('home on mobile', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('hero call to action is visible without scrolling, no sideways scroll', async ({ page }) => {
    await skipLoader(page);
    await page.goto('/');
    await expect(page.locator('#home').getByRole('link', { name: /Join us now/ })).toBeInViewport();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe('home on a short screen', () => {
  test.use({ viewport: { width: 812, height: 375 } });

  test('no pins, so the JOIN buttons and event controls are not clipped', async ({ page }) => {
    await skipLoader(page);
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.classList.contains('pins'))).toBe(
      false,
    );
    await page
      .locator('#join')
      .getByRole('link', { name: /Join us now/ })
      .scrollIntoViewIfNeeded();
    await expect(page.locator('#join').getByRole('link', { name: /Join us now/ })).toBeInViewport();
    await expect(page.locator('[data-words] .w').first()).toHaveAttribute('data-lit', '');
  });
});

test('the page behind the loader is inert until it lifts', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#home')).toHaveJSProperty('inert', true);
  await expect(page.locator('html')).not.toHaveAttribute('data-loading', '', { timeout: 6000 });
  await expect(page.locator('#home')).toHaveJSProperty('inert', false);
});
