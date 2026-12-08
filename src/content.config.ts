// Content collections. Field-by-field reference: docs/CONTENT-MODEL.md.
// A change here updates that file and the seed in the same PR.
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { readdirSync } from 'node:fs';
import type { SchemaContext } from 'astro:content';

// ---------------------------------------------------------------------------
// Loading
// ---------------------------------------------------------------------------

// Edge-case fixtures live in `<collection>/_fixtures/`. They load in `astro dev`
// and when DSC_FIXTURES=1 (CI, e2e), never in the production build.
const withFixtures = import.meta.env.DEV || process.env.DSC_FIXTURES === '1';

/** One file per entry; the file name (without folder or extension) is the slug. */
function entries(collection: string, extensions: string) {
  const pattern = `**/*.${extensions}`;
  return glob({
    base: `./src/content/${collection}`,
    pattern: withFixtures ? pattern : [pattern, '!_fixtures'],
    generateId: ({ entry }) =>
      entry
        .split('/')
        .pop()!
        .replace(/\.[^.]+$/, ''),
  });
}

/** Slugs that exist in a collection, read from disk (fixtures only when loaded). */
const slugCache = new Map<string, Set<string>>();
function slugsIn(collection: string) {
  let slugs = slugCache.get(collection);
  if (!slugs) {
    const files = readdirSync(`./src/content/${collection}`, { recursive: true, encoding: 'utf8' });
    slugs = new Set(
      files
        .map((file) => file.replaceAll('\\', '/'))
        .filter((file) => /\.(md|ya?ml)$/.test(file))
        .filter((file) => withFixtures || !file.startsWith('_fixtures/'))
        .map((file) =>
          file
            .split('/')
            .pop()!
            .replace(/\.[^.]+$/, ''),
        ),
    );
    slugCache.set(collection, slugs);
  }
  return slugs;
}

/**
 * A relation by slug that fails the build when the target entry doesn't exist.
 * (Astro's `reference()` alone only logs a broken reference.)
 */
function ref(collection: Parameters<typeof reference>[0]) {
  return reference(collection).refine((value) => !value || slugsIn(collection).has(value.id), {
    message: `No entry with this slug in \`${collection}\`. Check the spelling, or that it isn't a fixture.`,
  });
}

// ---------------------------------------------------------------------------
// Shared building blocks
// ---------------------------------------------------------------------------

const TODO = /\bTODO\b/;

/** Fails a published entry that still contains a `TODO` anywhere in its data. */
function noTodoWhenPublished(data: { draft?: boolean }, ctx: z.RefinementCtx) {
  if (data.draft) return;
  const walk = (value: unknown, path: (string | number)[]) => {
    if (typeof value === 'string' && TODO.test(value)) {
      ctx.addIssue({
        code: 'custom',
        path,
        message: '`TODO` is only allowed in drafts. Fill it in or set `draft: true`.',
      });
    } else if (Array.isArray(value)) {
      value.forEach((item, i) => walk(item, [...path, i]));
    } else if (value && typeof value === 'object' && !(value instanceof Date)) {
      for (const [key, item] of Object.entries(value)) walk(item, [...path, key]);
    }
  };
  walk(data, []);
}

/** Requires `<altKey>` whenever `<imageKey>` is set. */
function altFor(imageKey: string, altKey: string) {
  return (data: Record<string, unknown>, ctx: z.RefinementCtx) => {
    if (data[imageKey] && !(typeof data[altKey] === 'string' && data[altKey].trim())) {
      ctx.addIssue({
        code: 'custom',
        path: [altKey],
        message: `\`${altKey}\` is required when \`${imageKey}\` is set.`,
      });
    }
  };
}

/** Exactly one of a `people` relation or a plain name. */
function personOrName(data: { person?: unknown; name?: string }, ctx: z.RefinementCtx) {
  if (!data.person === !data.name) {
    ctx.addIssue({
      code: 'custom',
      path: ['name'],
      message: 'Set either `person` (a Profile) or `name`, not both.',
    });
  }
}

/** Open Graph image: a JPG or PNG in public/og/, served as-is (never WebP). */
const ogImage = z
  .string()
  .regex(
    /^\/og\/[a-z0-9/-]+\.(jpe?g|png)$/,
    'Use a JPG or PNG path under /og/, e.g. /og/events/<slug>.jpg',
  );

const text = z.string().trim().min(1);
const url = z.url();
const markdown = z.string().trim().min(1);

const CAMPUSES = ['Alam Sutera', 'Kemanggisan'] as const;

/** Accents a department or flagship event may use: Ocean neon tokens only. */
const ACCENTS = ['neon-cyan', 'neon-ice', 'dabby-orange', 'dabby-amber'] as const;

// ---------------------------------------------------------------------------
// Event modules (27). One component per type in src/components/event-modules/.
// ---------------------------------------------------------------------------

function eventModules({ image }: SchemaContext) {
  const mod = <T extends string, S extends z.ZodRawShape>(type: T, shape: S) =>
    z.object({ type: z.literal(type), hidden: z.boolean().default(false), ...shape });

  const button = z.object({ label: text, url: z.string().min(1) });

  return z.discriminatedUnion('type', [
    mod('hero', {
      variant: z.enum(['image', 'video', 'gradient', 'interactive']).default('gradient'),
      heading: text.optional(),
      subheading: z.string().optional(),
      buttons: z.array(button).default([]),
    }),
    mod('announcement', {
      text,
      link: z.string().optional(),
      tone: z.enum(['info', 'warning']).default('info'),
    }),
    mod('registration', {
      formUrl: url,
      deadline: z.coerce.date(),
      quota: z.number().int().positive().optional(),
      feeText: z.string().optional(),
      buttonLabel: text.default('Register'),
      closedMessage: text.default('Registration is closed.'),
    }),
    mod('countdown', { target: z.enum(['start', 'deadline']).default('start') }),
    mod('overview', { body: markdown }),
    mod('highlights', {
      items: z
        .array(z.object({ icon: z.string().optional(), title: text, text: z.string().optional() }))
        .min(1),
    }),
    mod('audience', { text: markdown, requirements: z.array(text).default([]) }),
    mod('agenda', {
      items: z
        .array(
          z.object({
            day: z.string().optional(),
            time: z.string().optional(),
            title: text,
            speaker: z.string().optional(),
            location: z.string().optional(),
          }),
        )
        .min(1),
    }),
    mod('speakers', {
      people: z
        .array(
          z
            .object({
              name: text,
              title: z.string().optional(),
              organization: z.string().optional(),
              photo: image().optional(),
              photoAlt: z.string().optional(),
              linkedin: url.optional(),
              bio: z.string().optional(),
            })
            .superRefine(altFor('photo', 'photoAlt')),
        )
        .min(1),
    }),
    mod('partners', {
      partners: z
        .array(
          z
            .object({
              name: text,
              logo: image().optional(),
              logoAlt: z.string().optional(),
              url: url.optional(),
              tier: z.string().optional(),
            })
            .superRefine(altFor('logo', 'logoAlt')),
        )
        .min(1),
    }),
    mod('venue', {
      room: z.string().optional(),
      address: text,
      mapUrl: url.optional(),
      notes: z.string().optional(),
    }),
    mod('timeline', {
      stages: z
        .array(z.object({ name: text, date: z.coerce.date(), description: z.string().optional() }))
        .min(1),
    }),
    mod('prizes', {
      prizes: z.array(z.object({ rank: text, reward: text, note: z.string().optional() })).min(1),
    }),
    mod('rules', {
      body: markdown,
      files: z
        .array(
          z.object({
            label: text,
            file: z.string().regex(/^\/files\/.+\.pdf$/, 'A PDF under /files/'),
          }),
        )
        .default([]),
    }),
    mod('results', {
      winners: z
        .array(
          z.object({
            rank: text,
            team: text,
            members: z.array(text).default([]),
            projectUrl: url.optional(),
          }),
        )
        .min(1),
    }),
    mod('stats', { stats: z.array(z.object({ value: text, label: text })).min(1) }),
    mod('gallery', {
      layout: z.enum(['grid', 'masonry', 'carousel']).default('grid'),
      images: z
        .array(z.object({ file: image(), alt: text, caption: z.string().optional() }))
        .min(1),
    }),
    mod('video', {
      url,
      title: text,
      poster: image().optional(),
      posterAlt: z.string().optional(),
    }).superRefine(altFor('poster', 'posterAlt')),
    mod('materials', {
      items: z
        .array(
          z.object({
            label: text,
            url,
            kind: z
              .enum(['slides', 'code', 'dataset', 'recording', 'article', 'other'])
              .default('other'),
          }),
        )
        .min(1),
    }),
    mod('testimonials', {
      quotes: z
        .array(
          z
            .object({
              name: text,
              role: z.string().optional(),
              quote: text,
              photo: image().optional(),
              photoAlt: z.string().optional(),
            })
            .superRefine(altFor('photo', 'photoAlt')),
        )
        .min(1),
    }),
    mod('committee', {
      people: z
        .array(
          z
            .object({
              person: ref('people').optional(),
              name: z.string().optional(),
              role: text,
              photo: image().optional(),
              photoAlt: z.string().optional(),
            })
            .superRefine(personOrName)
            .superRefine(altFor('photo', 'photoAlt')),
        )
        .min(1),
    }),
    mod('faq', { items: z.array(z.object({ question: text, answer: markdown })).min(1) }),
    // People in fallback order: the first is the main contact.
    mod('contact', {
      people: z
        .array(
          z.object({
            name: text,
            role: z.string().optional(),
            email: z.email().optional(),
            instagram: z.string().optional(),
            whatsapp: z
              .string()
              .regex(/^\d{8,15}$/, 'International format, digits only')
              .optional(),
          }),
        )
        .min(1),
    }),
    mod('social-embed', {
      url: z
        .url()
        .regex(
          /^https:\/\/(www\.)?(instagram\.com|tiktok\.com)\//,
          'An Instagram or TikTok post URL',
        ),
    }),
    mod('related', {
      events: z.array(ref('events')).default([]),
      articles: z.array(ref('articles')).default([]),
    }),
    mod('showpiece', {
      // Must name a component in src/components/showpieces/ (checked when the event page renders).
      component: z.string().regex(/^[A-Z][A-Za-z0-9]*$/, 'A PascalCase component name'),
      props: z.array(z.object({ key: text, value: z.string() })).default([]),
    }),
    mod('custom', {
      heading: text.optional(),
      body: markdown,
      image: image().optional(),
      imageAlt: z.string().optional(),
      alignment: z.enum(['left', 'right', 'center']).default('left'),
    }).superRefine(altFor('image', 'imageAlt')),
  ]);
}

// ---------------------------------------------------------------------------
// Collections
// ---------------------------------------------------------------------------

const EVENT_TYPES = [
  'workshop',
  'seminar',
  'company-visit',
  'competition',
  'leadership',
  'social',
  'pkm',
  'recruitment',
  // To confirm with organizers (see CONTENT-INVENTORY.md).
  'expo',
  'outing',
] as const;

const events = defineCollection({
  loader: entries('events', 'md'),
  schema: (ctx) =>
    z
      .object({
        title: text,
        /** Start, in WIB: `2026-10-10T19:00:00+07:00`. A bare date means 00:00 UTC. */
        date: z.coerce.date(),
        endDate: z.coerce.date().optional(),
        venue: z.string().optional(),
        campus: z.enum(CAMPUSES).optional(),
        type: z.enum(EVENT_TYPES).optional(),
        tier: z.enum(['Activist', 'Pengurus']).optional(),
        department: ref('departments').optional(),
        partners: z.array(text).default([]),
        cover: ctx.image().optional(),
        coverAlt: z.string().optional(),
        summary: text,
        seoDescription: z.string().max(160).optional(),
        ogImage: ogImage.optional(),
        ogImageAlt: z.string().optional(),
        layout: z.enum(['standard', 'flagship']).default('standard'),
        theme: z
          .object({
            accent: z.enum(ACCENTS).default('neon-cyan'),
            heroVariant: z.enum(['image', 'video', 'gradient', 'interactive']).default('gradient'),
            pattern: z.enum(['none', 'grid', 'scanlines', 'dots']).default('none'),
            fonts: z.enum(['default', 'mono-display']).default('default'),
          })
          .optional(),
        modules: z.array(eventModules(ctx)).default([]),
        /** Old site path, for the redirect map (slice 18). */
        oldPath: z.string().startsWith('/').optional(),
        draft: z.boolean().default(false),
      })
      .superRefine(altFor('cover', 'coverAlt'))
      .superRefine(altFor('ogImage', 'ogImageAlt'))
      .superRefine(noTodoWhenPublished)
      .superRefine((data, ctx) => {
        if (!data.draft && !data.type) {
          ctx.addIssue({
            code: 'custom',
            path: ['type'],
            message: 'A published event needs a `type`.',
          });
        }
        if (data.tier && data.type !== 'recruitment') {
          ctx.addIssue({
            code: 'custom',
            path: ['tier'],
            message: '`tier` is only for recruitment events.',
          });
        }
        if (data.type === 'recruitment' && !data.tier) {
          ctx.addIssue({
            code: 'custom',
            path: ['tier'],
            message: 'A recruitment event needs a `tier`.',
          });
        }
        if (data.theme && data.layout !== 'flagship') {
          ctx.addIssue({
            code: 'custom',
            path: ['theme'],
            message: '`theme` is only for `layout: flagship`.',
          });
        }
        if (data.endDate && data.endDate < data.date) {
          ctx.addIssue({
            code: 'custom',
            path: ['endDate'],
            message: '`endDate` is before `date`.',
          });
        }
        const hasDeadline = data.modules.some((m) => m.type === 'registration');
        data.modules.forEach((m, i) => {
          if (m.type === 'countdown' && m.target === 'deadline' && !hasDeadline) {
            ctx.addIssue({
              code: 'custom',
              path: ['modules', i, 'target'],
              message: 'A deadline countdown needs a Registration CTA module.',
            });
          }
        });
      }),
});

const articles = defineCollection({
  loader: entries('articles', 'md'),
  schema: ({ image }) =>
    z
      .object({
        title: text,
        date: z.coerce.date(),
        tags: z
          .array(z.enum(['DSC Program', 'Competition', 'Education Program', 'Tutorial']))
          .default([]),
        cover: image().optional(),
        coverAlt: z.string().optional(),
        summary: text,
        author: ref('people'),
        relatedEvent: ref('events').optional(),
        ogImage: ogImage.optional(),
        ogImageAlt: z.string().optional(),
        draft: z.boolean().default(false),
      })
      .superRefine(altFor('cover', 'coverAlt'))
      .superRefine(altFor('ogImage', 'ogImageAlt'))
      .superRefine(noTodoWhenPublished),
});

const departments = defineCollection({
  loader: entries('departments', 'yaml'),
  schema: ({ image }) =>
    z
      .object({
        name: text,
        shortName: z.string().optional(),
        logo: image().optional(),
        logoAlt: z.string().optional(),
        description: z.string().optional(),
        accent: z.enum(ACCENTS).optional(),
        order: z.number().int().default(0),
        /** `false` = retired: the page stays for past generations. */
        active: z.boolean().default(true),
      })
      .superRefine(altFor('logo', 'logoAlt')),
});

/** Contact modules. A button renders only when enabled and filled. */
const contacts = z
  .object({
    instagram: z
      .object({
        enabled: z.boolean().default(false),
        handle: z
          .string()
          .regex(/^[A-Za-z0-9._]{1,30}$/, 'Handle only, without @ or URL')
          .optional(),
      })
      .default({ enabled: false }),
    whatsapp: z
      .object({
        enabled: z.boolean().default(false),
        number: z
          .string()
          .regex(/^\d{8,15}$/, 'International format, digits only (e.g. 62812…)')
          .optional(),
        message: z.string().optional(),
        /** WhatsApp/LINE hide when the person is an alumnus; on = keep showing (consent). */
        keepForAlumni: z.boolean().default(false),
      })
      .default({ enabled: false, keepForAlumni: false }),
    line: z
      .object({
        enabled: z.boolean().default(false),
        id: z.string().optional(),
        keepForAlumni: z.boolean().default(false),
      })
      .default({ enabled: false, keepForAlumni: false }),
  })
  .default({
    instagram: { enabled: false },
    whatsapp: { enabled: false, keepForAlumni: false },
    line: { enabled: false, keepForAlumni: false },
  })
  .superRefine((value, ctx) => {
    const required = { instagram: 'handle', whatsapp: 'number', line: 'id' } as const;
    for (const [key, field] of Object.entries(required) as [keyof typeof required, string][]) {
      const contact = value[key] as { enabled: boolean } & Record<string, unknown>;
      if (contact.enabled && !contact[field]) {
        ctx.addIssue({
          code: 'custom',
          path: [key, field],
          message: `The ${key} contact is enabled but \`${field}\` is empty. Fill it in or turn it off.`,
        });
      }
    }
  });

const people = defineCollection({
  loader: entries('people', 'yaml'),
  schema: ({ image }) =>
    z
      .object({
        name: text,
        role: text,
        department: ref('departments').optional(),
        generation: z.string().optional(),
        period: z.string().optional(),
        history: z
          .array(z.object({ period: text, department: ref('departments').optional(), role: text }))
          .default([]),
        photo: image().optional(),
        photoAlt: z.string().optional(),
        bio: z.string().optional(),
        status: z.enum(['current', 'alumni']).default('current'),
        /** Off → the Profile gets `noindex`. Switch on only with a bio and consent. */
        indexable: z.boolean().default(false),
        order: z.number().int().default(0),
        contacts,
      })
      .superRefine(altFor('photo', 'photoAlt')),
});

const testimonials = defineCollection({
  loader: entries('testimonials', 'yaml'),
  schema: ({ image }) =>
    z
      .object({
        name: text,
        formerRole: text,
        period: text,
        currentRole: text,
        photo: image().optional(),
        photoAlt: z.string().optional(),
        /** Exactly as published, and only with the alumnus's consent. */
        quote: text,
        order: z.number().int().default(0),
        draft: z.boolean().default(false),
      })
      .superRefine(altFor('photo', 'photoAlt'))
      .superRefine(noTodoWhenPublished),
});

const projects = defineCollection({
  loader: entries('projects', 'md'),
  schema: ({ image }) =>
    z
      .object({
        title: text,
        people: z.array(ref('people')).default([]),
        date: z.coerce.date(),
        type: z.enum(['competition', 'research', 'personal']),
        result: z.string().optional(),
        tags: z.array(text).default([]),
        repoUrl: url.optional(),
        demoUrl: url.optional(),
        cover: image().optional(),
        coverAlt: z.string().optional(),
        summary: text,
        ogImage: ogImage.optional(),
        ogImageAlt: z.string().optional(),
        draft: z.boolean().default(false),
      })
      .superRefine(altFor('cover', 'coverAlt'))
      .superRefine(altFor('ogImage', 'ogImageAlt'))
      .superRefine(noTodoWhenPublished),
});

const publications = defineCollection({
  loader: entries('publications', 'md'),
  schema: ({ image }) =>
    z
      .object({
        title: text,
        type: z.enum([
          'journal-article',
          'conference-paper',
          'preprint',
          'research-article',
          'thesis-summary',
        ]),
        /** Order matters. Each is a Profile (`person`) or an external `name` + `affiliation`. */
        authors: z
          .array(
            z
              .object({
                person: ref('people').optional(),
                name: z.string().optional(),
                affiliation: z.string().optional(),
              })
              .superRefine(personOrName),
          )
          .min(1),
        date: z.coerce.date(),
        abstract: text,
        keywords: z.array(text).default([]),
        venue: z.string().optional(),
        doi: z
          .string()
          .regex(/^10\.\d{4,9}\/\S+$/, 'A bare DOI such as 10.1234/abcd, without https://doi.org/')
          .optional(),
        externalUrl: url.optional(),
        /** In public/papers/, ≤ 10 MB. Empty when the publisher disallows self-archiving. */
        pdf: z
          .string()
          .regex(/^\/papers\/.+\.pdf$/, 'A PDF under /papers/')
          .optional(),
        license: z.enum(['CC-BY-4.0', 'CC-BY-NC-4.0', 'all-rights-reserved']).default('CC-BY-4.0'),
        relatedProject: ref('projects').optional(),
        cover: image().optional(),
        coverAlt: z.string().optional(),
        ogImage: ogImage.optional(),
        ogImageAlt: z.string().optional(),
        featured: z.boolean().default(false),
        draft: z.boolean().default(true),
        verification: z
          .object({
            verified: z.boolean().default(false),
            verifiedBy: z
              .enum(['dsc-research', 'lecturer-advisor', 'external-peer-review'])
              .optional(),
            verifiedDate: z.coerce.date().optional(),
            /** Public, one or two lines. Reviewer names and comments stay in the Sheet. */
            verificationNote: z.string().max(240).optional(),
          })
          .default({ verified: false })
          .superRefine((v, ctx) => {
            if (v.verified && (!v.verifiedBy || !v.verifiedDate)) {
              ctx.addIssue({
                code: 'custom',
                path: v.verifiedBy ? ['verifiedDate'] : ['verifiedBy'],
                message: 'A verified publication needs both `verifiedBy` and `verifiedDate`.',
              });
            }
          }),
        officialDetails: z
          .object({
            publisher: z.string().optional(),
            issn: z.string().optional(),
            isbn: z.string().optional(),
            volume: z.string().optional(),
            issue: z.string().optional(),
            pages: z.string().optional(),
          })
          .optional(),
      })
      .superRefine(altFor('cover', 'coverAlt'))
      .superRefine(altFor('ogImage', 'ogImageAlt'))
      .superRefine(noTodoWhenPublished),
});

const ASSET_CATEGORIES = [
  'Brand',
  'Mascot',
  'Templates',
  'Photo archive',
  'Documents',
  'Partner logos',
  'Other',
] as const;

const assets = defineCollection({
  loader: entries('assets', 'yaml'),
  schema: z
    .object({
      title: text,
      category: z.enum(ASSET_CATEGORIES),
      description: z.string().optional(),
      /** Drive, Docs, Canva or Figma link: a plain outbound link only. */
      url: url.optional(),
      access: z.enum(['public', 'members']).default('members'),
      /** A role, never a person. */
      owner: text,
      format: z.string().optional(),
      /** Older than 12 months → "may be out of date" label. */
      lastChecked: z.coerce.date().optional(),
      order: z.number().int().default(0),
      visible: z.boolean().default(true),
    })
    .superRefine((data, ctx) => {
      if (data.visible && !data.url) {
        ctx.addIssue({ code: 'custom', path: ['url'], message: 'A visible asset needs a `url`.' });
      }
      if (data.visible) noTodoWhenPublished({ ...data, draft: false }, ctx);
    }),
});

const site = defineCollection({
  loader: glob({ base: './src/content/site', pattern: 'site.yaml' }),
  schema: z.object({
    tagline: text,
    heroText: text,
    /** Year the club was founded (Home numbers, About). */
    founded: z.number().int().min(2000).max(2100),
    vision: text,
    mission: z.array(text).min(1),
    values: z.array(text).default([]),
    benefits: z.array(z.object({ title: text, description: text })).default([]),
    email: z.email().optional(),
    socials: z.object({
      instagram: url.optional(),
      tiktok: url.optional(),
      youtube: url.optional(),
      linkedin: url.optional(),
    }),
    campuses: z.array(z.enum(CAMPUSES)).min(1),
    partners: z.array(text).default([]),
    /** Official BINUS registration (Tier: Member). */
    joinUrl: url,
    /** On → /join redirects to `joinUrl` at build time. */
    joinRedirect: z.boolean().default(false),
    joinSteps: z.array(z.object({ text })).default([]),
    /** /join FAQ; the section is left out while empty. */
    joinFaq: z.array(z.object({ question: text, answer: text })).default([]),
    tiers: z
      .array(
        z.object({
          name: z.enum(['Member', 'Activist', 'Pengurus']),
          requirement: text,
          applyMethod: text,
        }),
      )
      .length(3),
    recruitmentOpen: z.boolean().default(false),
    contactEnquiryTypes: z.array(text).min(1),
    contactMessages: z.object({ success: text, error: text }),
    /** Public Turnstile site key for the /contact widget. Unset → the form is replaced by email. */
    turnstileSiteKey: z.string().trim().min(1).optional(),
    /** Public Cloudflare Web Analytics site token. Unset → no beacon. */
    analyticsToken: z.string().trim().min(1).optional(),
    /** Fallback OG image when an entry has neither `ogImage` nor `cover`. */
    defaultOgImage: ogImage.optional(),
    defaultOgImageAlt: z.string().optional(),
    assetsHelpText: z.string().optional(),
    assetCategories: z.array(z.enum(ASSET_CATEGORIES)).min(1),
    webTeam: z
      .array(z.object({ generation: text, people: z.array(ref('people')).min(1), role: text }))
      .default([]),
    researchIntro: z.string().optional(),
    researchSubmitUrl: url.optional(),
    researchVerifyHelp: z.string().optional(),
    /** Public source repository: /about-site links its code and issues (`<repoUrl>/issues/new`). */
    repoUrl: url.optional(),
  }),
});

export const collections = {
  events,
  articles,
  departments,
  people,
  testimonials,
  projects,
  publications,
  assets,
  site,
};
