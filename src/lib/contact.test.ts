import { describe, expect, it } from 'vitest';
import { site } from '../data/site';
import { buildMailtoHref, buildQuoteMessage, validateContact, type ContactInput } from './contact';
import { computeQuote, type QuoteInput } from './quote';

const valid: ContactInput = {
  name: 'Awa Dossou',
  phone: '+229 01 97 00 00 00',
  email: '',
  message: 'Transport de 20 palettes.',
};

const normalise = (value: string): string => value.replace(/[  ]/g, ' ');

describe('validateContact', () => {
  it('accepts a complete request without email', () => {
    expect(validateContact(valid)).toEqual({});
  });

  it('requires name, phone and message', () => {
    expect(validateContact({ name: ' ', phone: '', email: '', message: '\n' })).toEqual({
      name: 'name-required',
      phone: 'phone-required',
      message: 'message-required',
    });
  });

  it.each(['1234 567', '01-02-03', 'abc 12345678', '+229 01 97 abc'])('rejects phone %s', (phone) => {
    expect(validateContact({ ...valid, phone }).phone).toBe('phone-invalid');
  });

  it.each(['01970000', '+229.01.97.00.00.00', '01-97-00-00'])('accepts phone %s', (phone) => {
    expect(validateContact({ ...valid, phone }).phone).toBeUndefined();
  });

  it('checks the email format only when provided', () => {
    expect(validateContact({ ...valid, email: 'awa@example' }).email).toBe('email-invalid');
    expect(validateContact({ ...valid, email: 'awa@example.bj' }).email).toBeUndefined();
  });
});

describe('buildQuoteMessage', () => {
  it('describes the estimated trip', () => {
    const input: QuoteInput = { fromId: 'cotonou', toId: 'parakou', weightKg: 2000, cargo: 'fragile', express: true };
    const result = computeQuote(input);
    if (!result.ok) throw new Error(result.error);
    const message = normalise(buildQuoteMessage(result.quote, input));
    expect(message).toContain('Cotonou -> Parakou');
    expect(message).toContain('415 km');
    expect(message).toContain('2000 kg');
    expect(message).toContain('Fragile');
    expect(message).toContain('Express : oui');
    expect(message).toContain('Camion 5 t');
    expect(message).toContain('394 000 FCFA');
  });
});

describe('buildMailtoHref', () => {
  it('targets the company address and encodes subject and body', () => {
    const href = buildMailtoHref({ ...valid, name: 'Jean & Fils', message: 'Ligne 1\nCéréales' });
    expect(href.startsWith(`mailto:${site.email}?subject=`)).toBe(true);
    expect(href).not.toContain('\n');
    expect(href).toContain(encodeURIComponent('Jean & Fils'));
    expect(href).toContain(encodeURIComponent('Ligne 1\nCéréales'));

    const body = new URL(href).searchParams.get('body');
    expect(body).toContain('Téléphone : +229 01 97 00 00 00');
    expect(body).not.toContain('Email :');
  });

  it('adds the email line when provided', () => {
    const body = new URL(buildMailtoHref({ ...valid, email: 'awa@example.bj' })).searchParams.get('body');
    expect(body).toContain('Email : awa@example.bj');
  });
});
