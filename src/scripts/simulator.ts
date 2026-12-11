import { quoteErrorMessages, sectionIds, simulatorCopy } from '../data/content';
import { cargoCoefficients, type CargoType } from '../data/pricing';
import { buildQuoteMessage } from '../lib/contact';
import { formatFcfa, formatKm } from '../lib/format';
import { computeQuote, type Quote, type QuoteErrorCode, type QuoteInput } from '../lib/quote';

const isCargoType = (value: string): value is CargoType => value in cargoCoefficients;

function readInput(form: HTMLFormElement): QuoteInput {
  const data = new FormData(form);
  const weight = String(data.get('weight') ?? '').trim();
  const cargo = String(data.get('cargo') ?? '');
  return {
    fromId: String(data.get('from') ?? ''),
    toId: String(data.get('to') ?? ''),
    // An empty field must not become 0, which would hide the "missing" case.
    weightKg: weight === '' ? Number.NaN : Number(weight),
    cargo: isCargoType(cargo) ? cargo : 'general',
    express: data.get('express') !== null,
  };
}

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function prefillContact(quote: Quote, input: QuoteInput): void {
  const message = document.querySelector<HTMLTextAreaElement>('#contact-message');
  const contact = document.getElementById(sectionIds.contact);
  if (!message || !contact) return;
  const quoteText = buildQuoteMessage(quote, input);
  // Keep anything the visitor already wrote instead of silently replacing it.
  const current = message.value.trim();
  message.value = current === '' ? quoteText : `${current}\n\n${quoteText}`;
  contact.scrollIntoView();
  message.focus({ preventScroll: true });
}

function renderQuote(result: HTMLElement, quote: Quote, input: QuoteInput): void {
  const lines = element('dl', 'mt-6 divide-y divide-ink/15 border-y border-ink/15');
  for (const line of quote.lines) {
    const row = element('div', 'flex justify-between gap-4 py-2');
    row.append(element('dt', 'text-muted', line.label), element('dd', 'shrink-0 font-semibold', formatFcfa(line.amount)));
    lines.append(row);
  }

  const button = element(
    'button',
    'mt-6 min-h-11 w-full rounded bg-accent px-5 py-2 font-semibold text-white hover:bg-accent-dark sm:w-auto',
    simulatorCopy.quoteButton,
  );
  button.type = 'button';
  button.addEventListener('click', () => prefillContact(quote, input));

  result.replaceChildren(
    element('p', 'text-sm font-semibold uppercase tracking-widest text-muted', `${quote.from.name} → ${quote.to.name}`),
    element('p', 'mt-2 font-display text-5xl', formatFcfa(quote.total)),
    element('p', 'mt-3', `Distance estimée : ${formatKm(quote.distanceKm)}`),
    element('p', '', `Véhicule : ${quote.vehicle.name}`),
    lines,
    element('p', 'mt-4 text-sm text-muted', simulatorCopy.disclaimer),
    button,
  );
}

function renderError(result: HTMLElement, error: QuoteErrorCode): void {
  const message = element('p', 'font-semibold text-error', quoteErrorMessages[error]);
  if (error !== 'weight-too-heavy') {
    result.replaceChildren(message);
    return;
  }
  const link = element('a', 'mt-4 inline-flex min-h-11 items-center font-semibold underline', simulatorCopy.tooHeavyLink);
  link.href = `#${sectionIds.contact}`;
  result.replaceChildren(message, link);
}

const FIELD_BY_ERROR: Record<QuoteErrorCode, string> = {
  'unknown-city': 'to',
  'same-city': 'to',
  'foreign-route': 'to',
  'weight-missing': 'weight',
  'weight-not-positive': 'weight',
  'weight-too-heavy': 'weight',
};

function markInvalidField(form: HTMLFormElement, error: QuoteErrorCode | null): void {
  for (const field of form.querySelectorAll('[aria-invalid]')) field.removeAttribute('aria-invalid');
  if (error === null) return;
  const field = form.elements.namedItem(FIELD_BY_ERROR[error]);
  if (field instanceof HTMLElement) {
    field.setAttribute('aria-invalid', 'true');
    field.focus();
  }
}

export function initSimulator(): void {
  const form = document.querySelector<HTMLFormElement>('[data-simulator-form]');
  const result = document.querySelector<HTMLElement>('[data-simulator-result]');
  if (!form || !result) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = readInput(form);
    const outcome = computeQuote(input);
    markInvalidField(form, outcome.ok ? null : outcome.error);
    if (outcome.ok) renderQuote(result, outcome.quote, input);
    else renderError(result, outcome.error);
  });
}
