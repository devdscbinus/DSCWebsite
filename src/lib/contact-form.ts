// Browser-side checks for the /contact form. They mirror the route's zod schema
// (src/pages/api/contact.ts) so most mistakes are caught before a request; the route
// stays the real check. Pure logic, unit-tested (tests/unit/contact-form.test.ts).

export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  organization: 150,
  messageMin: 10,
  messageMax: 5000,
} as const;

export interface ContactFields {
  name: string;
  email: string;
  organization: string;
  enquiryType: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

/** Field order on the page: focus goes to the first field with an error. */
export const CONTACT_FIELD_ORDER: (keyof ContactFields)[] = [
  'name',
  'email',
  'organization',
  'enquiryType',
  'message',
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContact(fields: ContactFields, enquiryTypes: string[]): ContactErrors {
  const errors: ContactErrors = {};
  const name = fields.name.trim();
  const email = fields.email.trim();
  const message = fields.message.trim();

  if (!name) errors.name = 'Enter your name.';
  else if (name.length > CONTACT_LIMITS.name)
    errors.name = `Keep it under ${CONTACT_LIMITS.name} characters.`;

  if (!email || email.length > CONTACT_LIMITS.email || !EMAIL.test(email))
    errors.email = 'Enter a valid email address.';

  if (fields.organization.trim().length > CONTACT_LIMITS.organization)
    errors.organization = `Keep it under ${CONTACT_LIMITS.organization} characters.`;

  if (!enquiryTypes.includes(fields.enquiryType)) errors.enquiryType = 'Choose an enquiry type.';

  if (message.length < CONTACT_LIMITS.messageMin) errors.message = 'Write at least a sentence.';
  else if (message.length > CONTACT_LIMITS.messageMax)
    errors.message = 'Keep it under 5,000 characters.';

  return errors;
}

export function firstErrorField(errors: ContactErrors): keyof ContactFields | undefined {
  return CONTACT_FIELD_ORDER.find((key) => errors[key]);
}
