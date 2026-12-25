/**
 * Every address the site shows, in one place.
 *
 * The founders' addresses are on audaxity.in, which receives mail through
 * Zoho. General and Minutes enquiries still go to the Gmail inbox; moving them
 * to a domain address is a one-line change here once that mailbox exists.
 */

export const EMAIL = {
  /** General enquiries, shown on /contact and in form error messages. */
  general: "audaxitytechnologies@gmail.com",
  /** Institutions, demos and pilots. Same inbox until the domain is set up. */
  minutes: "audaxitytechnologies@gmail.com",
  /** Reaches both founders. */
  founders: "founder@audaxity.in",
  manan: "manan.dudeja@audaxity.in",
  pulkit: "pulkit.taneja@audaxity.in",
} as const;

export const SOCIAL = {
  linkedin: "https://www.linkedin.com/company/audaxity-technologies",
  github: "https://github.com/Audaxity-Technologies",
} as const;
