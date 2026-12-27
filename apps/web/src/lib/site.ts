// apps/web/src/lib/site.ts - Links from 1NEON to the rest of neon1.tech, kept to the environment they are read in. The
// site and 1NEON share one origin (neon1.tech in production, dev.neon1.tech on dev), so a link to the site is a plain
// path ("/report-bug/"), never the production address; the same path then lands on dev from dev and on production from
// production. Text written elsewhere (the policies, copied from the corpus) names the production address in full, and
// is rewritten to its path where it is drawn. site.test.ts fails the build on a new hardcoded production address.


// neon1.tech's own address, with or without www
const PRODUCTION = /^https?:\/\/(www\.)?neon1\.tech(?=[/?#]|$)/;


/** The whole privacy policy, on the site: /1NEON/privacy shows only its 1NEON part */
export const PRIVACY_POLICY = "/knowledge/policies/privacy/";


/** An address on this site written in full becomes its path, so it opens in the environment it is read in; anything else is unchanged.
 * A policy's link to "the privacy policy" at /1NEON/privacy goes to the whole one */
export const ownSite = (href: string) => {
  const path = PRODUCTION.test(href) ? href.replace(PRODUCTION, "").replace(/^(?!\/)/, "/") : href;
  return /^\/1NEON\/privacy\/?$/.test(path) ? PRIVACY_POLICY : path;
};
