/**
 * Every address the site shows, in one place.
 *
 * The brand playbook asks for a domain address (hello@ / minutes@audaxity.in)
 * instead of Gmail, and that is the right move — but only once those
 * mailboxes exist on Google Workspace or Zoho. A domain address that bounces
 * is worse than a Gmail one that works, so the Gmail address stays until the
 * domain mail is live. Swapping is a one-line change here.
 */

export const EMAIL = {
  /** General enquiries, shown on /contact and in form error messages. */
  general: "audaxitytechnologies@gmail.com",
  /** Institutions, demos and pilots. Same inbox until the domain is set up. */
  minutes: "audaxitytechnologies@gmail.com",
} as const;

export const SOCIAL = {
  linkedin: "https://www.linkedin.com/company/audaxity-technologies",
  github: "https://github.com/Audaxity-Technologies",
} as const;
