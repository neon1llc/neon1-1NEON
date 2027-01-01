// apps/web/src/live/journey.ts - The free-account journey, start to finish: Noor, who runs a fictional
// building-supply yard, starts a free account from the sign-in screen, writes down what her project
// needs, and asks for a first read; Pradeep at neon1 reads the request, answers in her project, and,
// after they talk, makes her account a client. The cursor follows whoever is acting, and the line under
// the controls says whose side it is. Every name, business, and form here is made up.


import { openDone, openTab } from "./tabs.ts";
import { CONTACT_TO } from "../../../api/src/lib/contact.ts";
import { devUser, liveEngine } from "../lib/api.ts";
import { clearCache, refreshAll } from "../lib/nav.ts";
import type { Show, Stage } from "@neon1llc/portal/walkthrough";
import { MailWindow } from "./props.ts";
import { PRADEEP } from "./seed.ts";


// The live engine, loaded when first used
const engine = async () => (await liveEngine())!;

// Noor, who isn't a client of anyone yet, and her business as she types it at sign-up
export const NOOR = "noor@calderbuildingsupply.example";
const SHOP = "Calder Building Supply";
// The project she writes down, and the request inside it
const PROJECT = {
  name: "Answer the insurer's security questions",
  today: "Our insurer sent a cyber-coverage form with 31 questions. Our files sit on one office PC and a USB drive, and I can't answer about half of them.",
  outcome: "Honest answers by the deadline, the gaps listed, and the cheapest fixes first.",
  example: "The form asks whether we back up and have tested a restore. We back up when someone remembers, and we've never tried a restore.",
};


/** Noor's free account's pages (the address ends in a random part the sign-up chose) */
async function shop() {
  const me = await (await engine()).actAs<{ orgs: { slug: string; name: string }[] }>(NOOR, "/me");
  return `/o/${me.orgs.find((o) => o.name === SHOP)!.slug}`;
}

/** Open someone's inbox with everything 1NEON sent them so far; the caller closes it */
async function inbox(s: Stage, owner: string) {
  const mail = new MailWindow(owner);
  mail.fill((await engine()).outbox());
  await s.wait(700);
  return mail;
}

/** Open the newest message whose subject matches, the way a person would: click its row */
async function read(s: Stage, mail: MailWindow, subject: string | RegExp) {
  await s.click(() => mail.row(subject), 300);
  mail.open([...mail.el.querySelectorAll(".mail-row")].indexOf(mail.row(subject)!));
  await s.wait(700);
}

/** Switch whose screen this is: the same portal, as the other person sees it in their own browser */
async function become(s: Stage, email: string, path: string) {
  await s.wait(0);
  devUser.set(email);
  clearCache();
  await refreshAll();
  await s.wait(300);
  await s.open(path, 900);
}


/** The journey as a show: sign-up to client, both sides */
export const JOURNEY: Show = {
  id: "free",
  // A reload partway resumes on a fresh copy, where the account in the address no longer exists: start from the front
  path: "/",
  title: "From sign-up to client",
  blurb: "Sign up, write down a project, ask for a first read, and become a client",
  intro: {
    heading: "Meet Noor",
    text: [
      "Noor runs Calder Building Supply, a fictional lumber and hardware yard with eleven employees. Her insurer sent a security questionnaire she can't fully answer. She isn't a client yet and would rather write things down before any call.",
      "Watch her start a 1NEON account, write down what her project needs, and ask for a first read. Then switch to neon1: it reads her request, answers in her project, and, after they talk, makes her account a client account.",
    ],
  },
  length: "about six minutes",
  end: "An account, a written-down project, and a client.",
  recap: "Noor saw what the account holds, signed up with a code by email, wrote down one project, and asked for a first read. neon1 read it, asked her a question in the project, and promoted her account to a client once they'd talked. Everything she wrote stayed where it was.",
  sections: [
    {
      id: "free-start",
      title: "Create an account",
      run: async (s) => {
        await s.say("Noor runs a fictional building-supply yard. She wants help with an insurance form, not a call yet");
        await s.think("I'd rather write it down first. Create an account.");
        await s.click({ sel: "button", text: "Create an account" }, 900);
        await s.hover(".signin-limits", 1400);
        await s.think("Three projects, kept 30 days after my last change. Fair.");
      },
    },
    {
      id: "free-form",
      title: "Create the account",
      run: async (s) => {
        await s.say("A few answers are needed. Website, place, and how she found neon1 are optional");
        await s.type("#su-email", NOOR, 200);
        await s.type("#su-name", "Noor Haddad", 200);
        await s.choose("#su-kind", "small", 300);
        await s.type("#su-org", SHOP, 300);
        if (await s.has(".su-more")) await s.click(".su-more", 500);
        await s.type("#su-city", "Hudson", 200);
        await s.choose("#su-state", "NY", 300);
        await s.choose("#su-found", "maps", 300);
        await s.click(".su-terms input", 400);
        await s.click({ sel: "button", text: "Create account" }, 1200);
      },
    },
    {
      id: "free-code",
      title: "Prove the email",
      run: async (s) => {
        await s.say("1NEON emails a code to prove the address. No password");
        await s.waitFor("#code", 8000);
        const mail = await inbox(s, NOOR);
        let code = "";
        try {
          await read(s, mail, "sign-in code");
          code = mail.code()?.value ?? "";
          await s.hover(() => mail.code()?.el, 700);
        } finally {
          await mail.close();
        }
        await s.type("#code", code, 400);
        await s.click({ sel: "form button", text: "Sign in" }, 1600);
      },
    },
    {
      id: "free-home",
      title: "Her account",
      run: async (s) => {
        // The first time in, 1NEON offers a one-minute tour; she skips it for now
        const offer = await s.waitFor({ sel: "dialog[open] h2", text: "New here?" }, 8000).catch(() => undefined);
        if (offer) {
          await s.click({ sel: "dialog[open] button", text: "Skip" }, 900);
        }
        await s.say("Home says what the account is for, with the sample project, walkthrough, and FAQs beside it");
        await s.hover(".prospect-note", 1400);
        await s.say("It also says how long the account is kept, and offers a download");
        await s.hover(".keep-card", 1200);
        await s.think("Kept 30 days after my last change. I'd like a little longer while I decide.");
        await s.say("Keep it 30 more days adds 30 days to the date shown, once");
        await s.click({ sel: ".keep-card button", text: "Keep it 30 more days" }, 1400);
        await s.hover(".keep-card strong", 1000);
      },
    },
    {
      id: "free-needs",
      title: "Write down the needs",
      run: async (s) => {
        await s.say("She writes down one project: what happens now, what she wants, and a real example");
        await s.go(`${await shop()}/projects`, "Projects");
        await s.click({ sel: "a, button", text: "New project" }, 700);
        await s.type(".cp-name", PROJECT.name);
        await s.type(".cp-sum", PROJECT.today);
        await s.click({ sel: "button.cp-prop", text: "Blank" }, 500);
        await s.click({ sel: ".cp-menu button", text: "Security readiness" }, 500);
        await s.click({ sel: "button", text: "Create project" }, 1600);
        await s.say("What done looks like goes on Overview");
        // An action button: the first press opens its name, the second acts
        await s.click('button.act[title^="Edit project details"]', 400);
        await s.click('button.act[title^="Edit project details"]', 600);
        await s.type("#po", PROJECT.outcome);
        await s.click({ sel: "form button", text: /^Save$/ }, 900);
        await s.say("The real example is the first question in Needs");
        await openTab(s, "Needs", 900);
        await s.think("The backup question is the best example.");
        await s.type('textarea[aria-label^="Answer:"]', PROJECT.example);
        await s.click({ sel: "button", text: "Save answer" }, 900);
      },
    },
    {
      id: "free-ask",
      title: "Ask for a first read",
      run: async (s) => {
        await s.say("Home's Next step shows how far her project is outlined, with a tip for what would help");
        await s.go(`${await shop()}/workspace`, "Home");
        await s.waitFor(".outline-list li", 15000);
        await s.hover(".outline-list li", 1200);
        await s.think("One project, so it's already chosen. A note, and she asks.");
        await s.type("#ask-note", "The insurer's deadline is the end of the month. Weekday mornings are best if a call helps.", 300);
        await s.click({ sel: ".request-ask button", text: "Request a first read" }, 1000);
        // The last look lists what could still be added, and she can send it anyway
        await s.hover("dialog[open] .ns-quote", 900);
        await s.click({ sel: "dialog[open] button", text: /^Submit request( anyway)?$/ }, 1400);
        await s.hover(".next-status", 900);
      },
    },
    {
      id: "free-pradeep",
      title: "neon1 answers",
      run: async (s) => {
        await s.say("Now neon1's side: the request reaches neon1's inbox");
        const mail = await inbox(s, CONTACT_TO);
        try {
          await read(s, mail, "First read requested");
          await s.hover(() => mail.link("Open the account"), 900);
          await s.click(() => mail.link("Open the account"), 500);
        } finally {
          await mail.close();
        }
        const base = await shop();
        await become(s, PRADEEP, `${base}/workspace`);
        await s.say("neon1 opens her project, as it can in every account");
        await s.go(`${base}/projects`, "Projects");
        await s.click({ sel: ".ptr a, .tl-row a", text: PROJECT.name }, 1000);
        await openTab(s, "Needs", 900);
        await openDone(s, "One real example");
        await s.click({ sel: ".item-open", text: "One real example" }, 900);
        await s.say("neon1 asks its question in a comment, which she sees in 1NEON and by email");
        await s.type('textarea[aria-label="Write a comment"]', "Thanks, Noor. How many people use the office PC, and is the register on the same network?");
        await s.click({ sel: ".comment-box button", text: "Send" }, 1000);
        await s.click('dialog[open] button[aria-label="Close dialog"]', 600);
      },
    },
    {
      id: "free-reply",
      title: "Noor replies",
      run: async (s) => {
        await become(s, NOOR, `${await shop()}/workspace`);
        await s.say("Back on Noor's screen, the bell has something new");
        await s.click(".bell-btn", 1400);
        await s.click({ sel: ".bell-list a.note", text: /comment/i }, 1000);
        await openDone(s, "One real example");
        await s.click({ sel: ".item-open", text: "One real example" }, 900);
        await s.type('textarea[aria-label="Write a comment"]', "Five people use it, and yes, the register is on the same network. The insurer wants the form back by the end of next month.");
        await s.click({ sel: ".comment-box button", text: "Send" }, 1000);
        await s.click('dialog[open] button[aria-label="Close dialog"]', 600);
        await s.say("They talk for thirty minutes, and she'd like to go ahead");
        await s.wait(1200);
      },
    },
    {
      id: "free-promote",
      title: "Make it a client",
      run: async (s) => {
        // Clients, filtered to free accounts, is where his screen opens
        await become(s, PRADEEP, "/all/clients?kind=free");
        await s.say("neon1's side again: Clients, filtered to Free, lists everyone who signed themselves up");
        await s.hover({ sel: ".ctr", text: SHOP }, 1200);
        await s.think("Calder Building Supply, Hudson, found us on Google Maps. Promote.");
        await s.click({ sel: ".ctr .row-menu-btn", text: SHOP }, 700);
        await s.click({ sel: ".row-menu-list button", text: "Promote" }, 900);
        await s.say("Promoting gives the next client ID and lifts every limit. Nothing in her work changes");
        await s.click({ sel: "dialog[open] button", text: "Promote" }, 1400);
      },
    },
    {
      id: "free-client",
      title: "A client account",
      run: async (s) => {
        await become(s, NOOR, `${await shop()}/workspace`);
        await s.say("On Noor's Home, the free-account note and the keep date are gone");
        await s.hover("h1", 1000);
        await s.think("No more expiry date. I'm a client now.");
        await s.say("Her project is right where she left it, and the work goes on from there");
        await s.go(`${await shop()}/projects`, "Projects");
        await s.hover({ sel: ".ptr, .tl-row", text: PROJECT.name }, 1400);
      },
    },
  ],
};
