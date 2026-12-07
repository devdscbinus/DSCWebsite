import { expect, test, type Page } from '@playwright/test';

// /events and the event template. Runs against the build with content fixtures
// (DSC_FIXTURES=1): upcoming sample flagship, Activist recruitment and minimal seminar;
// a past workshop whose deadline has passed; a draft (src/content/events/_fixtures/).

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

const noHorizontalScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe('/events', () => {
  test('loads with one h1, indexable, no console errors or sideways scroll', async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto('/events');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Events · DSC BINUS');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      'Every event, in one place.',
    );
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    await expect(page.locator('nav[aria-label="Main"] a[href="/events"]')).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test('upcoming in the strip, soonest first, with the running registration chip', async ({
    page,
  }) => {
    await page.goto('/events');
    const cards = page.locator('[data-strip] > li');
    await expect(cards.getByRole('heading', { level: 3 })).toHaveText([
      'Sample Activist Recruitment',
      'Sample Flagship Summit',
      'Sample Minimal Seminar',
    ]);
    await expect(cards.nth(1).locator('[data-reg-chip]')).toContainText(
      /Registration closes in \d+d \d+h/,
    );
    await expect(cards.nth(2).locator('[data-reg-chip]')).toHaveCount(0);
    await expect(page.getByText('Sample Draft Event')).toHaveCount(0);
  });

  test('past events are rows grouped by year', async ({ page }) => {
    await page.goto('/events');
    // Real published events share the page with the fixtures, so check the shape, not the count.
    const groups = page.locator('[data-year]');
    const years = await groups.evaluateAll((els) =>
      els.map((el) => Number(el.querySelector('h3')?.textContent?.match(/\d{4}/)?.[0])),
    );
    expect(years.length).toBeGreaterThan(0);
    expect(years).toEqual([...years].sort((a, b) => b - a));
    const year = groups.filter({ has: page.locator('a[href="/events/sample-workshop-closed"]') });
    await expect(year.getByRole('heading', { level: 3 })).toHaveAccessibleName(
      /^2026\s?, \d+ events?$/,
    );
    await expect(year.locator('a[href="/events/sample-workshop-closed"]')).toBeVisible();
  });

  test('the strip scrolls with its buttons', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Buttons are checked on desktop; phones swipe');
    await page.setViewportSize({ width: 900, height: 800 });
    await page.goto('/events');
    const strip = page.locator('[data-strip]');
    const prev = page.getByRole('button', { name: 'Previous events' });
    const next = page.getByRole('button', { name: 'Next events' });
    await expect(prev).toBeDisabled();
    await next.click();
    await expect.poll(() => strip.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await expect(prev).toBeEnabled();
  });

  test('a card opens its event page from the keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard navigation is a desktop check');
    await page.goto('/events');
    await page.locator('[data-strip] a[href="/events/sample-flagship"]').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/events\/sample-flagship\/?$/);
  });
});

test.describe('/events/<slug>', () => {
  test('flagship: theme, visible modules in order, hidden ones left out', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/events/sample-flagship');
    await expect(page).toHaveTitle('Sample Flagship Summit · DSC BINUS');
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      'Sample Flagship Summit',
    );
    await expect(page.locator('.event')).toHaveClass(/flagship/);
    await expect(page.locator('.event')).toHaveClass(/pattern-grid/);
    await expect(page.locator('.event')).toHaveClass(/mono-display/);

    for (const id of ['register', 'countdown', 'agenda', 'speakers', 'gallery', 'faq', 'custom']) {
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    }
    // Results, Recap stats, Materials and Testimonials are hidden in the fixture.
    for (const id of ['results', 'stats', 'materials', 'testimonials']) {
      await expect(page.locator(`#${id}`)).toHaveCount(0);
    }
    await expect(page.getByRole('region', { name: 'Showpiece: SampleShowpiece' })).toContainText(
      'A developer-built section goes here.',
    );
    // Committee: a linked Profile shows its name, a plain name shows as written.
    await expect(page.locator('#committee')).toContainText('Sample Person');
    await expect(page.locator('#committee')).toContainText('Sample Volunteer');
    expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test('contact module lists the main contact, then fallbacks in order', async ({ page }) => {
    await page.goto('/events/sample-flagship');
    const section = page.locator('section#contact');
    const people = section.locator('[data-contact]');
    await expect(people).toHaveCount(2);
    await expect(people.nth(0)).toContainText('Sample Contact');
    await expect(people.nth(0)).not.toHaveClass(/fallback/);
    await expect(section.getByText('If no reply')).toBeVisible();
    await expect(people.nth(1)).toHaveClass(/fallback/);
    await expect(people.nth(1)).toContainText('Sample Fallback');
    await expect(people.nth(1).getByRole('link', { name: /Email/ })).toHaveAttribute(
      'href',
      'mailto:sample-fallback@example.com',
    );
  });

  test('open registration: form button, chip, countdown', async ({ page }) => {
    await page.goto('/events/sample-flagship');
    const register = page.locator('#register');
    const form = register.getByRole('link', { name: /Register/ });
    await expect(form).toHaveAttribute('href', 'https://forms.gle/sample-fixture');
    await expect(form).toHaveAttribute('target', '_blank');
    await expect(form).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(register.locator('[data-reg-chip]')).toContainText('Registration closes in');
    await expect(page.locator('#countdown [data-unit="days"]')).toHaveText(/^\d+$/);
  });

  test('the CTA closes in the browser once the deadline passes', async ({ page }) => {
    // After the fixture's deadline (1 Mar 2030), before its start (20 Mar 2030).
    await page.clock.setFixedTime(new Date('2030-03-05T12:00:00+07:00'));
    await page.goto('/events/sample-flagship');
    const register = page.locator('#register');
    await expect(register.getByRole('link', { name: /Register/ })).toBeHidden();
    await expect(register.getByText('Registration is closed.')).toBeVisible();
    await expect(register.locator('[data-reg-chip]')).toHaveText('Registration closed');
    await expect(page.locator('#countdown-title')).toHaveText('Registration closed');
  });

  test('a passed deadline renders closed at build time', async ({ page }) => {
    await page.goto('/events/sample-workshop-closed');
    const register = page.locator('#register');
    await expect(register.locator('[data-reg-chip]')).toHaveText('Registration closed');
    await expect(register.getByText('Registration is closed.')).toBeVisible();
    await expect(register.getByRole('link', { name: /Register/ })).toBeHidden();
  });

  test('a minimal event renders its core without modules', async ({ page }) => {
    await page.goto('/events/sample-seminar-minimal');
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      'Sample Minimal Seminar',
    );
    await expect(page.locator('section.mod')).toHaveCount(0);
    await expect(page.locator('[data-reg-chip]')).toHaveCount(0);
  });

  test('Event JSON-LD and Open Graph meta', async ({ page }) => {
    await page.goto('/events/sample-flagship');
    // Organization JSON-LD is on every page; pick the Event block.
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const ld = blocks.map((b) => JSON.parse(b)).find((b) => b['@type'] === 'Event');
    expect(ld).toBeDefined();
    expect(ld.name).toBe('Sample Flagship Summit');
    expect(ld.startDate).toBe('2030-03-20T02:00:00.000Z');
    expect(ld.location.name).toBe('Sample Hall, BINUS University Alam Sutera');
    expect(ld.offers.url).toBe('https://forms.gle/sample-fixture');
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      'Sample Flagship Summit',
    );
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      'content',
      'Fictional flagship fixture with every event module turned on.',
    );
  });

  test('drafts and presets have no page', async ({ request }) => {
    for (const slug of ['sample-draft-event', '_template-workshop', '_template-flagship']) {
      expect((await request.get(`/events/${slug}`)).status(), slug).toBe(404);
    }
  });

  test('Home event cards link to their event page', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#events a[href="/events/sample-flagship"]')).toHaveCount(1);
  });
});

test.describe('/events with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('everything shows at once; the open chip does not pulse', async ({ page }) => {
    await page.goto('/events/sample-flagship');
    await expect(page.locator('html')).toHaveClass(/static/);
    await expect(page.locator('h1 .ch').first()).toHaveCSS('opacity', '1');
    await expect(page.locator('#register [data-reg-chip] .mark')).toHaveCSS(
      'animation-name',
      'none',
    );
  });
});
