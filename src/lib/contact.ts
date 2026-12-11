import { site } from '../data/site';
import { contactCopy } from '../data/content';
import { cargoLabels } from '../data/pricing';
import { formatFcfa, formatKm } from './format';
import type { Quote, QuoteInput } from './quote';

export interface ContactInput {
  name: string;
  phone: string;
  email: string;
  message: string;
}

export type ContactField = keyof ContactInput;

export type ContactErrorCode =
  | 'name-required'
  | 'phone-required'
  | 'phone-invalid'
  | 'email-invalid'
  | 'message-required';

export type ContactErrors = Partial<Record<ContactField, ContactErrorCode>>;

const MIN_PHONE_DIGITS = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContact(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  if (!input.name.trim()) errors.name = 'name-required';

  const phone = input.phone.trim();
  const phoneDigits = phone.replace(/[\s+.\-]/g, '');
  if (!phone) errors.phone = 'phone-required';
  else if (!/^\d+$/.test(phoneDigits) || phoneDigits.length < MIN_PHONE_DIGITS) errors.phone = 'phone-invalid';

  const email = input.email.trim();
  if (email && !EMAIL_PATTERN.test(email)) errors.email = 'email-invalid';
  if (!input.message.trim()) errors.message = 'message-required';
  return errors;
}

export function buildQuoteMessage(quote: Quote, input: QuoteInput): string {
  return [
    'Bonjour,',
    '',
    'Je souhaite un devis pour le transport suivant :',
    `- Trajet : ${quote.from.name} -> ${quote.to.name} (distance estimée : ${formatKm(quote.distanceKm)})`,
    `- Poids : ${input.weightKg} kg`,
    `- Nature : ${cargoLabels[input.cargo]}`,
    `- Express : ${input.express ? 'oui' : 'non'}`,
    `- Véhicule : ${quote.vehicle.name}`,
    `- Estimation du simulateur : ${formatFcfa(quote.total)} (indicative, hors taxes)`,
    '',
    'Merci de me confirmer le prix et la date d’enlèvement.',
  ].join('\n');
}

export function buildMailtoHref(input: ContactInput): string {
  const body = [
    input.message.trim(),
    '',
    `Nom : ${input.name.trim()}`,
    `Téléphone : ${input.phone.trim()}`,
    ...(input.email.trim() ? [`Email : ${input.email.trim()}`] : []),
  ].join('\n');
  const subject = `${contactCopy.subject} - ${input.name.trim()}`;
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
