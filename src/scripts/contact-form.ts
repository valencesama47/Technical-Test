import { contactCopy, contactErrorMessages } from '../data/content';
import { site } from '../data/site';
import { buildMailtoHref, validateContact, type ContactField, type ContactInput } from '../lib/contact';

const fieldOrder: readonly ContactField[] = ['name', 'phone', 'email', 'message'];

function readInput(form: HTMLFormElement): ContactInput {
  const data = new FormData(form);
  const read = (field: ContactField): string => String(data.get(field) ?? '');
  return { name: read('name'), phone: read('phone'), email: read('email'), message: read('message') };
}

function showOpenedStatus(status: HTMLElement): void {
  const link = document.createElement('a');
  link.href = `mailto:${site.email}`;
  link.className = 'underline';
  link.textContent = site.email;
  status.replaceChildren(`${contactCopy.opened} `, link, '.');
}

export function initContactForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  const status = form?.querySelector<HTMLElement>('[data-contact-status]');
  if (!form || !status) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = readInput(form);
    const errors = validateContact(input);
    let firstInvalid: HTMLElement | undefined;

    for (const field of fieldOrder) {
      const control = form.elements.namedItem(field);
      const slot = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
      if (!(control instanceof HTMLElement) || !slot) continue;
      const code = errors[field];
      control.setAttribute('aria-invalid', String(code !== undefined));
      slot.textContent = code ? contactErrorMessages[code] : '';
      if (code && !firstInvalid) firstInvalid = control;
    }

    if (firstInvalid) {
      status.textContent = '';
      firstInvalid.focus();
      return;
    }
    window.location.href = buildMailtoHref(input);
    showOpenedStatus(status);
  });
}
