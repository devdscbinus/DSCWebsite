import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { firstErrorField, validateContact } from '../../src/lib/contact-form.ts';

const TYPES = ['General', 'Partnership'];
const valid = {
  name: 'Test Person',
  email: 'test@example.com',
  organization: '',
  enquiryType: 'General',
  message: 'Hello, this is a test message.',
};

describe('validateContact', () => {
  test('a complete message passes', () => {
    assert.deepEqual(validateContact(valid, TYPES), {});
  });

  test('names each missing or invalid field', () => {
    const errors = validateContact(
      { name: ' ', email: 'nope', organization: '', enquiryType: 'Other', message: 'short' },
      TYPES,
    );
    assert.deepEqual(Object.keys(errors).sort(), ['email', 'enquiryType', 'message', 'name']);
  });

  test('applies the route limits', () => {
    const errors = validateContact(
      {
        ...valid,
        name: 'x'.repeat(101),
        organization: 'x'.repeat(151),
        message: 'x'.repeat(5001),
      },
      TYPES,
    );
    assert.deepEqual(Object.keys(errors).sort(), ['message', 'name', 'organization']);
  });

  test('trims before checking the message length', () => {
    assert.ok(validateContact({ ...valid, message: '   hi        ' }, TYPES).message);
  });
});

describe('firstErrorField', () => {
  test('follows the order on the page', () => {
    assert.equal(firstErrorField({ message: 'x', email: 'y' }), 'email');
    assert.equal(firstErrorField({}), undefined);
  });
});
