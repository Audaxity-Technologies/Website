/**
 * Every address the site shows, in one place.
 *
 * ⚠ These mailboxes must exist before this goes live. The site previously
 * showed a Gmail address, which the brand playbook asked us to replace with
 * the domain; if Google Workspace or Zoho is not set up for audaxity.in yet,
 * mail sent here will bounce. Changing back is a one-line edit.
 */

export const EMAIL = {
  /** General enquiries, shown on /contact and in form error messages. */
  general: "hello@audaxity.in",
  /** Institutions, demos and pilots. */
  minutes: "minutes@audaxity.in",
} as const;

export const SOCIAL = {
  linkedin: "https://www.linkedin.com/company/audaxity-technologies",
  github: "https://github.com/Audaxity-Technologies",
} as const;
