import type { ContactErrorCode } from '../lib/contact';
import type { QuoteErrorCode } from '../lib/quote';
import type { VehicleId } from './pricing';

export const sectionIds = {
  services: 'services',
  simulator: 'simulateur',
  fleet: 'flotte',
  process: 'deroulement',
  faq: 'faq',
  contact: 'contact',
} as const;

export const navLinks = [
  { href: `#${sectionIds.services}`, label: 'Services' },
  { href: `#${sectionIds.simulator}`, label: 'Simulateur' },
  { href: `#${sectionIds.fleet}`, label: 'Flotte' },
  { href: `#${sectionIds.process}`, label: 'Déroulement' },
  { href: `#${sectionIds.faq}`, label: 'FAQ' },
  { href: `#${sectionIds.contact}`, label: 'Contact' },
] as const;

export const ctaLabels = {
  estimate: 'Estimer mon trajet',
  quote: 'Demander un devis',
} as const;

export const hero = {
  eyebrow: 'Transporteur routier basé à Cotonou',
  title: 'Transport de marchandises au Bénin, vers Lomé et Lagos',
  lead: 'De la fourgonnette de 1,5 t à la semi-remorque de 30 t, nous chargeons chez vous et livrons contre signature. Estimez le prix de votre trajet en quelques secondes.',
  fallbackAlt: 'Illustration d’un camion orange et bleu nuit roulant sur une route',
} as const;

export type ServiceIcon = 'package' | 'truck' | 'thermometer-snowflake' | 'zap';

export interface Service {
  icon: ServiceIcon;
  title: string;
  text: string;
}

export const services: readonly Service[] = [
  {
    icon: 'package',
    title: 'Lots et palettes',
    text: 'Quelques colis ou plusieurs palettes : la fourgonnette ou le camion 5 t selon le poids. Idéal pour les commerçants et les PME.',
  },
  {
    icon: 'truck',
    title: 'Camion complet',
    text: 'Un camion 10 t ou une semi-remorque dédiés à votre chargement, de l’entrepôt au chantier ou au magasin.',
  },
  {
    icon: 'thermometer-snowflake',
    title: 'Température dirigée',
    text: 'Produits frais et denrées sensibles transportés en caisse frigorifique, avec une majoration de 30 %.',
  },
  {
    icon: 'zap',
    title: 'Express',
    text: 'Départ prioritaire et trajet direct quand le délai compte, avec une majoration de 25 %.',
  },
];

export const fleetUsage: Record<VehicleId, string> = {
  van: 'Colis, cartons et petites livraisons en ville ou entre villes proches.',
  'truck-5t': 'Palettes, électroménager, marchandises de commerce.',
  'truck-10t': 'Matériaux de construction, stocks de magasin, déménagement d’entrepôt.',
  semi: 'Conteneurs vidés au port, gros volumes et chargements complets longue distance.',
};

export interface ProcessStep {
  title: string;
  text: string;
}

export const processSteps: readonly ProcessStep[] = [
  {
    title: 'Demande',
    text: 'Vous estimez le trajet avec le simulateur puis vous nous envoyez la demande de devis par email ou par téléphone.',
  },
  {
    title: 'Enlèvement',
    text: 'Nous confirmons le prix et le créneau, puis le chauffeur charge la marchandise à l’adresse convenue.',
  },
  {
    title: 'Transport',
    text: 'Le véhicule adapté au poids prend la route. Pour Lomé et Lagos, nous gérons le passage de la frontière avec vos documents.',
  },
  {
    title: 'Livraison contre signature',
    text: 'Le destinataire contrôle la marchandise et signe le bon de livraison. Vous êtes prévenu à la remise.',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const faq: readonly FaqItem[] = [
  {
    question: 'Quels documents devez-vous fournir ?',
    answer:
      'Pour un trajet au Bénin, la facture ou le bon de livraison suffit. Pour Lomé ou Lagos, prévoyez en plus la déclaration en douane et les certificats demandés pour votre marchandise. Nous vous indiquons la liste exacte au moment du devis.',
  },
  {
    question: 'La marchandise est-elle assurée ?',
    answer:
      'Les conditions d’assurance et le plafond de garantie sont précisés dans le devis, selon la valeur et la nature de la marchandise. Indiquez cette valeur dans votre demande.',
  },
  {
    question: 'Quels sont les délais ?',
    answer:
      'Ils dépendent de la distance et de la disponibilité des véhicules. Le délai d’enlèvement et la date de livraison prévue sont confirmés dans le devis. L’option express donne la priorité au départ.',
  },
  {
    question: 'Comment se passe le passage de frontière ?',
    answer:
      'Les trajets vers Lomé et Lagos incluent 35 000 FCFA de frais de frontière dans l’estimation. Le temps de contrôle à la douane varie : nous vous tenons informé pendant le trajet.',
  },
];

export const quoteErrorMessages: Record<QuoteErrorCode, string> = {
  'unknown-city': 'Choisissez une ville de départ et une ville d’arrivée dans la liste.',
  'same-city': 'La ville de départ et la ville d’arrivée sont identiques. Choisissez deux villes différentes.',
  'weight-missing': 'Indiquez le poids de la marchandise en kilogrammes.',
  'weight-not-positive': 'Le poids doit être supérieur à 0 kg.',
  'weight-too-heavy':
    'Au-delà de 30 000 kg, il faut plusieurs véhicules. Décrivez votre chargement dans une demande de devis.',
  'foreign-route':
    'Nous ne réalisons pas de trajet entre deux villes hors du Bénin. Choisissez au moins une ville au Bénin.',
};

export const quoteLineLabels = {
  pickup: 'Prise en charge',
  distance: 'Distance',
  cargo: 'Majoration nature',
  express: 'Majoration express',
  border: 'Frais de frontière',
  rounding: 'Arrondi',
} as const;

export const simulatorCopy = {
  eyebrow: 'Simulateur',
  title: 'Estimez le prix de votre trajet',
  lead: 'Choisissez les villes et le poids : le véhicule et le prix indicatif s’affichent aussitôt.',
  disclaimer: 'Estimation indicative, hors taxes',
  quoteButton: 'Demander un devis avec cette estimation',
  tooHeavyLink: 'Demander un devis',
} as const;

export const contactCopy = {
  eyebrow: 'Contact',
  title: 'Demander un devis',
  lead: 'Remplissez le formulaire : votre messagerie s’ouvre avec la demande prête à envoyer. Vous pouvez aussi nous appeler.',
  submit: 'Préparer l’email',
  note: 'Le bouton ouvre votre messagerie avec la demande pré-remplie. Rien n’est envoyé tant que vous ne validez pas l’envoi.',
  opened: 'Votre messagerie devrait s’ouvrir. Si rien ne se passe, écrivez-nous à',
  subject: 'Demande de devis transport',
} as const;

export const contactErrorMessages: Record<ContactErrorCode, string> = {
  'name-required': 'Indiquez votre nom.',
  'phone-required': 'Indiquez votre numéro de téléphone.',
  'phone-invalid': 'Le numéro doit contenir au moins 8 chiffres.',
  'email-invalid': 'L’adresse email n’est pas valide.',
  'message-required': 'Décrivez votre besoin en quelques mots.',
};

export const portBanner = {
  title: 'Du port de Cotonou à Lomé et Lagos',
  text: 'Marchandises sorties du port, stocks d’entrepôt, matériaux de chantier : un seul interlocuteur du chargement à la signature.',
} as const;

export const zones = ['Bénin, du littoral à Malanville', 'Lomé (Togo)', 'Lagos (Nigeria)'] as const;

export const demoNotice = 'Site de démonstration : entreprise et coordonnées fictives.';
