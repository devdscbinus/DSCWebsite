// Contact form endpoint: the only on-demand route (docs/ARCHITECTURE.md#contact-route).
// Order: method/size → parse → honeypot → validate → rate limit → Turnstile → Resend.
// Never log what a visitor typed: names, emails and messages are personal data (UU PDP).
import type { APIRoute } from 'astro';
import { z } from 'astro/zod';
import { env } from 'cloudflare:workers';
import { getSite } from '../../lib/content';

export const prerender = false;

const MAX_BODY_BYTES = 16 * 1024;

/** One line, no control characters: safe inside an email subject. */
const line = (max: number, missing: string) =>
  z
    .string(missing)
    .trim()
    .max(max, `Keep it under ${max} characters.`)
    .transform((value) => value.replace(/\p{Cc}+/gu, ' '));

function contactSchema(enquiryTypes: [string, ...string[]]) {
  return z.object({
    name: line(100, 'Enter your name.').pipe(z.string().min(1, 'Enter your name.')),
    email: z
      .string('Enter a valid email address.')
      .trim()
      .max(254, 'Enter a valid email address.')
      .pipe(z.email('Enter a valid email address.')),
    organization: line(150, 'Enter your organization.').optional(),
    enquiryType: z.enum(enquiryTypes, 'Choose an enquiry type.'),
    message: z
      .string('Write your message.')
      .trim()
      .min(10, 'Write at least a sentence.')
      .max(5000, 'Keep it under 5,000 characters.'),
  });
}

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

async function readFields(request: Request): Promise<Record<string, unknown> | null> {
  const type = request.headers.get('Content-Type') ?? '';
  try {
    if (type.includes('application/json')) {
      const body = await request.json();
      return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
    }
    if (
      type.includes('application/x-www-form-urlencoded') ||
      type.includes('multipart/form-data')
    ) {
      const form = await request.formData();
      return Object.fromEntries([...form].filter(([, value]) => typeof value === 'string'));
    }
  } catch {
    return null;
  }
  return null;
}

async function verifyTurnstile(secret: string, token: string, ip: string | null) {
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  });
  if (!response.ok) return false;
  const result = (await response.json()) as { success?: boolean };
  return result.success === true;
}

export const POST: APIRoute = async ({ request }) => {
  const config = env;
  const site = await getSite();
  const messages = site.contactMessages;

  const length = Number(request.headers.get('Content-Length') ?? 0);
  if (length > MAX_BODY_BYTES)
    return json(413, { ok: false, error: 'too_large', message: messages.error });

  const fields = await readFields(request);
  if (!fields) return json(400, { ok: false, error: 'bad_request', message: messages.error });

  // Honeypot: a hidden field people never fill. Pretend success so bots learn nothing.
  if (typeof fields.website === 'string' && fields.website.trim() !== '') {
    return json(200, { ok: true, message: messages.success });
  }

  const parsed = contactSchema(site.contactEnquiryTypes as [string, ...string[]]).safeParse(fields);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      errors[key] ??= issue.message;
    }
    return json(422, { ok: false, error: 'invalid', fields: errors, message: messages.error });
  }

  const ip = request.headers.get('CF-Connecting-IP');
  if (config.CONTACT_RATE_LIMITER && ip) {
    const { success } = await config.CONTACT_RATE_LIMITER.limit({ key: `contact:${ip}` });
    if (!success) return json(429, { ok: false, error: 'rate_limited', message: messages.error });
  }

  if (
    !config.TURNSTILE_SECRET ||
    !config.RESEND_API_KEY ||
    !config.CONTACT_TO ||
    !config.CONTACT_FROM
  ) {
    console.error(
      'contact: missing configuration (TURNSTILE_SECRET, RESEND_API_KEY, CONTACT_TO or CONTACT_FROM)',
    );
    return json(503, { ok: false, error: 'not_configured', message: messages.error });
  }

  const token = fields['cf-turnstile-response'];
  if (typeof token !== 'string' || token === '' || token.length > 2048) {
    return json(403, { ok: false, error: 'turnstile', message: messages.error });
  }
  if (!(await verifyTurnstile(config.TURNSTILE_SECRET, token, ip))) {
    return json(403, { ok: false, error: 'turnstile', message: messages.error });
  }

  const { name, email, organization, enquiryType, message } = parsed.data;
  const from = organization || name;
  const sent = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: config.CONTACT_FROM,
      to: [config.CONTACT_TO],
      reply_to: email,
      subject: `[DSC Website] ${enquiryType} from ${from}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Organization: ${organization || '-'}`,
        `Enquiry type: ${enquiryType}`,
        '',
        message,
      ].join('\n'),
    }),
  });
  if (!sent.ok) {
    console.error(`contact: Resend responded ${sent.status}`);
    return json(502, { ok: false, error: 'send_failed', message: messages.error });
  }

  return json(200, { ok: true, message: messages.success });
};

export const ALL: APIRoute = () => new Response(null, { status: 405, headers: { Allow: 'POST' } });
