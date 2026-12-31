// apps/web/src/live/shorts.ts - The short demos: one thing each, start to finish, linked from the
// FAQs and the live playback's menu. Each plays at /1NEON/live?play=<id>, on the real portal, with
// The owner's mail, phone, and passkey prompt drawn around it (props.ts).


import { liveEngine } from "../lib/api.ts";
import type { Show, Stage, Target } from "@neon1llc/portal/walkthrough";
import { tab } from "@neon1llc/ui/browser-store";
import type { Editor } from "@tiptap/core";
import { opening } from "./opening.ts";
import { fakePasskeys, MailWindow, Phone } from "./props.ts";
import { PREVIEW } from "./preview.ts";
import { COLLEAGUE, OWNER } from "./seed.ts";
import { S } from "./scenario.ts";
import { JOURNEY } from "./journey.ts";


// The client's pages, and the first names the captions use
const owner = S.owner.first;
const mate = S.colleague.first;
const base = `/o/${S.org.slug}`;
// The number 1NEON texts come from
const TEXTS_FROM = "1NEON · (844) 701-1281";
// The owner's mobile, made up
const MOBILE = "(555) 010-2030";

// The live engine, loaded when first used; a phone is 640px wide or less
const engine = async () => (await liveEngine())!;
const phone = () => innerWidth <= 640;


// --- Pieces the short demos share -------------------------------------------------------


/** Open the owner's mail with everything sent to her so far; the caller closes it */
async function openMail(s: Stage) {
  const mail = new MailWindow(OWNER);
  mail.fill((await engine()).outbox());
  await s.wait(700);
  return mail;
}

/** Open the newest message whose subject matches, as the owner would: click its row */
async function read(s: Stage, mail: MailWindow, subject: string | RegExp) {
  await s.click(() => mail.row(subject), 300);
  mail.open([...mail.el.querySelectorAll(".mail-row")].indexOf(mail.row(subject)!));
  await s.wait(700);
}

/** On a phone-sized screen the pretend phone would cover the field, so she puts it down to type */
async function putDown(ph: Phone) {
  if (phone()) await ph.close();
}

/** The newest text to the owner's phone, read off the phone (codes are its six digits) */
async function lastText() {
  const t = (await engine()).textsSent().at(-1);
  return t?.body ?? "";
}

/** Passkey prompts stay pretend for the whole short demo, wherever it starts */
let restorePasskeys: (() => void) | undefined;
function pretendPasskeys() {
  restorePasskeys ??= fakePasskeys(OWNER);
}

/** Open the profile from the menu, the way the owner would (go opens the menu first when it's tucked away) */
async function profile(s: Stage, section?: string) {
  const route = location.pathname.replace(/^\/1NEON\/(?:live|demo)/, "");
  await s.go(route.startsWith("/all/") ? "/all/me" : "/me");
  await s.waitFor("#notifications");
  if (section) await s.hover(section, 500);
}

/** Invite a teammate: an admin action, so 1NEON asks the owner to confirm it's her first */
async function inviteColleague(s: Stage) {
  await s.go(`${base}/people`, "People");
  await s.click({ sel: "button", text: "Invite people" }, 500);
  await s.type("#emails", COLLEAGUE, 300);
  await s.click({ sel: "button", text: "Send invitation" }, 1000);
}

/** Once she confirms, 1NEON sends the invitation by itself */
async function invited(s: Stage) {
  await s.waitFor({ sel: ".ptable.people .ptr", text: COLLEAGUE }, 8000);
  await s.hover({ sel: ".ptable.people .ptr", text: COLLEAGUE }, 900);
}

// The confirm dialog, once it's open
const CONFIRM: Target = { sel: "dialog[open] h2", text: "Confirm it's you" };


// --- The short demos ----------------------------------------------------------------


/** Join from an invitation: the email, the link, a code by email, and the first look around */
const invite: Show = {
  id: "invite",
  title: "Join from an invitation",
  blurb: "From the invite email to a first sign-in",
  intro: { text: [`${owner} is made up, and so is the company where she works. neon1 has invited her to its organization in 1NEON. Watch her open the invitation email, sign in with a code and no password, and take her first look around.`] },
  length: "about two minutes",
  end: "Invited to signed in, with no password at all.",
  sections: [
    {
      id: "invite-email",
      title: "The invitation",
      run: async (s) => {
        // The tour is offered once per browser session; this demo always shows the offer
        tab.drop("1neon.tour-offered");
        await s.say(`${owner} gets an email: neon1 invited ${S.org.name} to 1NEON`);
        const mail = await openMail(s);
        try {
          await read(s, mail, /invitation/i);
          await s.think(`neon1 invited me to ${S.org.name}. No password to make. Good.`);
          await s.hover(() => mail.link("Open the invitation"), 900);
          await s.click(() => mail.link("Open the invitation"), 600);
        } finally {
          await mail.close();
        }
        // The invite link opens 1NEON with her email filled in
        await s.open(`/?email=${encodeURIComponent(OWNER)}`);
        await s.wait(900);
      },
    },
    {
      id: "invite-code",
      title: "Sign in with a code",
      run: async (s) => {
        await s.say("Her email is filled in from the link, and 1NEON emails her a code");
        await s.click({ sel: "form button", text: "Continue" }, 1000);
        const mail = await openMail(s);
        let code = "";
        try {
          await read(s, mail, "sign-in code");
          code = mail.code()?.value ?? "";
          await s.think(`There it is: ${code}. It works for a few minutes.`);
          await s.hover(() => mail.code()?.el, 900);
        } finally {
          await mail.close();
        }
        await s.say("She types the code. No password, ever");
        await s.type("#code", code, 400);
        await s.click({ sel: "form button", text: "Sign in" }, 1600);
        await s.say(`1NEON shows who invited her. She accepts, and ${S.org.name} opens`);
        await s.click({ sel: "form button", text: "Accept" }, 1600);
      },
    },
    {
      id: "invite-tour",
      title: "First look",
      run: async (s) => {
        // Offered again when this section replays (Back, or a retry), not only after the first section
        tab.drop("1neon.tour-offered");
        await s.say("The first time in, 1NEON asks her name and offers a one-minute tour");
        await s.waitFor({ sel: "dialog[open] h2", text: "New here?" }, 8000);
        await s.type("#welcome-name", S.owner.name, 400);
        await s.click({ sel: "dialog[open] button", text: "Start the tour" }, 1200);
        // Step through the whole tour, with a thought at the stops that matter most to her
        const lines: Record<string, string> = {
          Home: "Home first. Good.",
          Projects: "Every project, and the phases it moves through. Got it.",
          Menu: "Every page is in the menu, then.",
          Search: "And search, for anything.",
        };
        for (let i = 0; i < 16; i++) {
          const next = await s.waitFor({ sel: ".driver-popover-next-btn" }, 3000).catch(() => undefined);
          if (!next) break;
          const title = document.querySelector(".driver-popover-title")?.textContent?.trim() ?? "";
          if (lines[title]) await s.think(lines[title]!);
          await s.click({ sel: ".driver-popover-next-btn" }, lines[title] ? 700 : 350);
        }
        await s.say("Home: what needs her, what's coming up, and what's new");
        await s.think("So this is where our project will live.");
        await s.hover({ sel: "h2.section-h", text: "Needs you" }, 1200);
      },
    },
  ],
};


/** Add a passkey: make one with a fingerprint, confirm an admin action with it, and sign in with it */
const passkey: Show = {
  id: "passkey",
  title: "Add a passkey",
  blurb: "Your fingerprint or face, for confirming and signing in",
  intro: { text: [`A passkey signs you in with your fingerprint, your face, or your device's PIN instead of a code. Watch ${owner}, ${S.owner.role} (a made-up company), add one, use it to confirm an admin action, and sign in with it.`] },
  length: "about three minutes",
  end: "A passkey: no codes to wait for, and nothing to phish.",
  sections: [
    opening("passkey-in", `${owner} opens 1NEON to add a passkey`, "neon1 said a passkey makes signing in and confirming things quicker. Let me sign in and add one."),
    {
      id: "passkey-add",
      title: "Make a passkey",
      run: async (s) => {
        pretendPasskeys();
        await s.say(`${owner} adds a passkey from her profile`);
        await profile(s, "#security");
        await s.click({ sel: "#security li button", text: "Add" }, 900);
        await s.say("Her computer asks for her fingerprint, and the passkey stays on the device");
        await s.click(".live-sheet .sh-yes", 1400);
        await s.hover({ sel: "#security li", text: "Passkey" }, 900);
        await s.say("A security email tells her, in case it wasn't her");
        const mail = await openMail(s);
        try {
          await s.think("And an email about it, in case it wasn't me. Good to know.");
          await read(s, mail, "passkey was added");
          await s.wait(1200);
        } finally {
          await mail.close();
        }
      },
    },
    {
      id: "passkey-confirm",
      title: "Confirm it's you",
      run: async (s) => {
        pretendPasskeys();
        await s.say("Inviting someone is an admin action, so 1NEON asks her to confirm it's her");
        await s.think(`Now let me invite ${mate}.`);
        await inviteColleague(s);
        await s.waitFor(CONFIRM);
        await s.think("It wants me to confirm it's me. That's what the passkey is for.");
        await s.click({ sel: "dialog[open] button", text: "Use my passkey" }, 900);
        await s.click(".live-sheet .sh-yes", 1200);
        await s.think("Confirmed, and the invitation went out by itself.");
        await invited(s);
      },
    },
    {
      id: "passkey-signin",
      title: "Sign in with it",
      run: async (s) => {
        pretendPasskeys();
        await s.say("Next time she signs in, she can use the passkey instead of an emailed code");
        await profile(s);
        await s.click({ sel: "#session button", text: "Sign out" }, 1400);
        await s.type("#email", OWNER, 300);
        await s.click({ sel: "form button", text: "Continue" }, 900);
        await s.click({ sel: "button", text: "Use my passkey" }, 900);
        await s.click(".live-sheet .sh-yes", 1600);
        await s.think("In. No code to wait for. Nice.");
        await s.hover({ sel: "h2.section-h", text: "Needs you" }, 1200);
      },
    },
  ],
};


/** Add an authenticator app: scan the QR code with a phone, type its code, then confirm with it */
const authenticator: Show = {
  id: "authenticator",
  title: "Add an authenticator app",
  blurb: "A 6-digit code from an app on your phone",
  intro: { text: [`An authenticator app shows a fresh 6-digit code every 30 seconds. Watch ${owner}, ${S.owner.role} (a made-up company), scan 1NEON's code with her phone, then use the app to confirm it's her.`] },
  length: "about two minutes",
  end: "An authenticator app: a fresh code every 30 seconds, even offline.",
  sections: [
    opening("totp-in", `${owner} opens 1NEON to add her authenticator app`, "I already use an authenticator app on my phone. Let me sign in and add 1NEON to it."),
    {
      id: "totp-scan",
      title: "Scan the code",
      run: async (s) => {
        await s.say(`${owner} sets up an authenticator app from her profile`);
        await profile(s, "#security");
        await s.click({ sel: "#security li button", text: "Set up" }, 1000);
        await s.waitFor({ sel: "dialog[open] img" }, 6000);
        await s.say("A QR code to scan, or a key to type");
        const ph = new Phone();
        try {
          ph.scanner();
          await s.click(".live-phone .ph-btn", 700);
          ph.camera();
          await s.hover({ sel: "dialog[open] img" }, 1200);
          const key = (document.querySelector("dialog[open] code.key")?.textContent ?? "").replace(/\s/g, "");
          ph.authenticator(key, OWNER);
          await s.hover(".live-phone .ph-code", 1200);
          await s.say("She types the code the app shows");
          const code = ph.code();
          await s.think(`It shows ${code}. A new one every 30 seconds.`);
          await putDown(ph);
          await s.type('dialog[open] input#totp-code', code, 400);
          await s.click({ sel: "dialog[open] button", text: "Turn on" }, 1400);
          await s.think("On. Now any admin step can ask for that code.");
          await s.hover({ sel: "#security li", text: "Authenticator app" }, 900);
        } finally {
          await ph.close();
        }
      },
    },
    {
      id: "totp-confirm",
      title: "Confirm it's you",
      run: async (s) => {
        // Setting the app up confirmed her for the day; this is the next day, when it has run out
        await (await engine()).nextDay();
        await s.say("The next day, inviting someone is an admin action, so 1NEON asks her to confirm it's her");
        await inviteColleague(s);
        await s.waitFor(CONFIRM);
        const ph = new Phone();
        try {
          const key = await totpKey();
          ph.authenticator(key, OWNER);
          await s.hover(".live-phone .ph-code", 1000);
          const code = ph.code();
          await putDown(ph);
          await s.type('dialog[open] input[aria-label="Code from your authenticator app"]', code, 400);
          await s.click({ sel: "dialog[open] button", text: "Confirm" }, 1000);
        } finally {
          await ph.close();
        }
        await invited(s);
      },
    },
  ],
};

// The authenticator's key, read from the in-browser API's own record (as the owner's phone holds it)
async function totpKey() {
  const e = await engine();
  const row = (e.snapshot().rows as { PK: string; SK: string; secret?: string; confirmed?: boolean }[]).find((r) => r.SK === "TOTP" && r.confirmed);
  return row?.secret ?? "";
}


/** Texts: add a number, prove it with a code, choose what texts you, and use text codes to confirm */
const texts: Show = {
  id: "texts",
  title: "Texts and text codes",
  blurb: "Notices by text, and a texted code to confirm it's you",
  intro: { text: [`Once texting is switched on, 1NEON can text the notices you choose and a code to confirm it's you. Watch ${owner}, ${S.owner.role} (a made-up company), add her number, agree to texts, and pick what reaches her.`] },
  length: "about three minutes",
  end: "Texts for what matters to her, and a texted code whenever 1NEON asks.",
  sections: [
    opening("texts-in", `${owner} opens 1NEON to get notices by text`, "I'm on my feet all day. Texts would reach me faster than email. Let me sign in and set them up."),
    {
      id: "texts-number",
      title: "Add your number",
      run: async (s) => {
        await s.say(`${owner} adds her mobile number and agrees to texts`);
        await profile(s);
        await s.type("#ph", MOBILE, 300);
        // A new number is saved first; agreeing to texts is its own save, so consent is always for the number on file
        await s.click({ sel: "button", text: /^Save phone and text settings$/ }, 1200);
        await s.say("Agreeing to texts is its own step, bound to that number");
        await s.hover("#notifications .sms-consent", 900);
        await s.think("Texts are optional, and I can reply STOP anytime. Yes.");
        await s.click("#notifications .sms-consent input", 500);
        await s.click({ sel: "button", text: /^Save phone and text settings$/ }, 1200);
        await s.say("A texted code proves the number is hers");
        await s.click({ sel: "button", text: "Text me a code" }, 900);
        const ph = new Phone();
        try {
          ph.messages(TEXTS_FROM, [await lastText()]);
          await s.hover(".live-phone .ph-msg", 1200);
          const code = /(\d{6})/.exec(await lastText())?.[1] ?? "";
          await putDown(ph);
          await s.type("#smscode", code, 400);
          await s.click({ sel: "button", text: "Confirm" }, 1200);
        } finally {
          await ph.close();
        }
        await s.hover("#notifications [role=status]", 900);
      },
    },
    {
      id: "texts-choose",
      title: "Choose what texts you",
      run: async (s) => {
        await s.say("She picks which notices also come by text");
        await profile(s, "#notifications .notify-texts");
        await s.think("Decisions and files matter most. Text me those.");
        await s.click('input[aria-label="Text me: Decisions and options"]', 500);
        await s.click('input[aria-label="Text me: Files"]', 500);
        await s.waitFor({ sel: ".settings-head [role=status]", text: "All changes saved." });
        await s.think("The texts only say something's new. The details stay in 1NEON.");
        await s.wait(900);
      },
    },
    {
      id: "texts-factor",
      title: "Text codes to confirm",
      run: async (s) => {
        await s.say("Text codes can also confirm it's her, like a passkey or an authenticator app");
        await profile(s, "#security");
        await s.think("I can use texted codes for the extra check, too. Turn on.");
        await s.click({ sel: "#security li button", text: "Turn on" }, 1200);
        await inviteColleague(s);
        await s.waitFor(CONFIRM);
        await s.click({ sel: "dialog[open] button", text: "Text me a code" }, 900);
        const ph = new Phone();
        try {
          ph.messages(TEXTS_FROM, (await engine()).textsSent().map((t) => t.body));
          await s.hover(".live-phone .ph-msg:last-child", 1200);
          const code = /(\d{6})/.exec(await lastText())?.[1] ?? "";
          await s.think(`${code}. Got it.`);
          await putDown(ph);
          await s.type('dialog[open] input[aria-label="Code from the text"]', code, 400);
          await s.click({ sel: "dialog[open] form button", text: "Confirm" }, 1000);
        } finally {
          await ph.close();
        }
        await invited(s);
      },
    },
  ],
};


/** Every short demo, in menu order */
/** The calendar: a few days off and a care plan's monthly call, added on Home, where everyone sees them */
const ISO = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
// The day button for a date, once its month is the one showing
const dayButton = (iso: string) => () => [...document.querySelectorAll<HTMLElement>(".strip.month .day:not(.blank)")][Number(iso.slice(8)) - 1];
/** Show a date's month, stepping forward with the arrow when it's next month */
async function toMonth(s: Stage, iso: string) {
  const shown = document.querySelector(".cal-head h2")?.textContent ?? "";
  const want = new Date(iso + "T12:00:00").toLocaleDateString(undefined, { month: "long", year: "numeric" });
  if (shown !== want) {
    await s.think("That's next month. One month on.");
    await s.click({ sel: ".cal-nav .icon-btn", nth: 1 }, 900);
  }
}
const calendar: Show = {
  id: "calendar",
  title: "Plan around time off",
  blurb: "Leave, office days, and a monthly call on Home's calendar",
  intro: { text: [`Home's calendar shows project dates beside the team's own: days off, office days, and regular calls. Watch ${owner}, ${S.owner.role} (a made-up company), add two days away and a monthly check-in.`] },
  length: "about two minutes",
  end: "On the calendar, where neon1 and the team plan around it.",
  sections: [
    opening("calendar-in", `${owner} opens 1NEON to add her days off`, "I'm away for two days, and neon1 wants a monthly check-in. Let me put both on the calendar."),
    {
      id: "calendar-leave",
      title: "Days off",
      run: async (s) => {
        const off = ISO(3), back = ISO(4);
        await s.say("Home's calendar shows a whole month, named at the top");
        await s.hover(".cal-head h2", 900);
        await s.think("The whole month. My days off are this week.");
        await toMonth(s, off);
        await s.click(dayButton(off), 700);
        await s.say("A day opens with a short form. Leave can name who's away");
        await s.choose("#ce-kind", "leave", 400);
        await s.choose("#ce-who", [...document.querySelectorAll<HTMLOptionElement>("#ce-who option")].find((o) => o.text.startsWith(owner))?.value ?? "", 400);
        await s.type("#ce-title", `${owner} away`, 300);
        await s.choose("#ce-end", back, 500);
        await s.click({ sel: ".cal-form button", text: "Add" }, 1200);
        await s.say("Both days carry a band, and Home can list who's away this week");
        await s.open(`${base}/workspace#away`);
        await s.hover({ sel: ".away h2" }, 1100);
        await s.think("There. neon1 will see I'm out.");
      },
    },
    {
      id: "calendar-care",
      title: "A monthly call",
      run: async (s) => {
        const call = ISO(9);
        await s.say("A care plan's check-in can repeat every month");
        await s.top();
        await toMonth(s, call);
        await s.click(dayButton(call), 700);
        await s.choose("#ce-kind", "care", 400);
        await s.type("#ce-title", "Monthly check-in with neon1", 300);
        await s.choose("#ce-time", "16:00", 400);
        await s.choose("#ce-rep", "monthly", 500);
        await s.think("Every month, at four.");
        await s.click({ sel: ".cal-form button", text: "Add" }, 1200);
        await s.say("Repeated lists what comes back each week or month");
        await s.click({ sel: ".ag-group summary", text: "Repeated" }, 900);
        await s.hover({ sel: ".ag-group li", text: "Monthly check-in" }, 1200);
        await s.say("Each change goes in the Activity log, saying exactly what was added");
        await s.open(`${base}/workspace#activity`);
        await s.hover({ sel: "[data-tour=activity] li", text: "calendar" }, 1600);
      },
    },
  ],
};


// Asking Trin about the work
const trin: Show = {
  id: "trin",
  title: "Ask Neo about the work",
  blurb: "What's stuck and what's next, with links to where it found each answer",
  intro: { text: [`Neo's Project tab answers from your organization's own projects, items, and pages, and links each answer to where it found it. Watch ${owner}, ${S.owner.role} (a made-up company), ask it what's holding her project up. Answers here are scripted; in 1NEON a model writes them from the same search.`] },
  length: "about a minute and a half",
  end: "Answers from her own work, each with a link to check it.",
  sections: [
    opening("trin-in", `${owner} opens 1NEON to see what's holding her project up`, "The project is marked at risk. Let me ask Neo what's stuck.", `${base}/projects/${S.template.key}`),
    {
      id: "trin-ask",
      title: "Ask what's stuck",
      run: async (s) => {
        await s.say("Neo is the round button at the bottom right, with a Project tab and the chat with neon1");
        await s.click(".n1chat-launch", 700);
        await s.click({ sel: ".n1chat-tab", text: "Project" }, 800);
        await s.say(`It reads only ${S.org.name}'s work, and leans on the project she has open`);
        await s.hover({ sel: ".n1chat-msg", text: "Neo here" }, 1200);
        await s.click({ sel: ".n1chat-chip", text: "What's stuck right now?" }, 1800);
        await s.say("Each answer cites the items it came from, listed under it as links");
        await s.hover({ sel: ".n1chat-msg.n1chat-in", text: "stand out" }, 2200);
        await s.think("The exports I owe are holding up the dry run. That's on me.");
      },
    },
    {
      id: "trin-next",
      title: "Ask what's next",
      run: async (s) => {
        await s.type(".n1chat-input", "What should we do next?", 300);
        await s.key("Enter", 1800);
        await s.hover({ sel: ".n1chat-msg.n1chat-in", text: "Start with" }, 2200);
        await s.say("Neo suggests and can't change anything. Each answer comes from her AI credit, up to 40 questions a day");
        await s.hover({ sel: ".n1chat-note", text: "About this" }, 1400);
      },
    },
  ],
};


// Every short, in menu order
/** Move the date line by days, one step at a time, the way the arrow and Page keys do (negative goes back) */
async function days(s: Stage, by: number, times: number, pause = 380) {
  for (let i = 0; i < times; i++) {
    const range = document.querySelector<HTMLInputElement>(".pb-range");
    if (!range) return;
    await s.choose(".pb-range", String(Math.max(0, Math.min(Number(range.max), Number(range.value) + by))), pause);
  }
}


/** What changed that day: the whole list, or on a phone its one line, until a tap opens the rest */
const dayList = () => [...document.querySelectorAll<HTMLElement>(".pb-one, .pb-day")].find((x) => x.offsetHeight > 0);


const playback: Show = {
  id: "playback",
  title: "Play a project back",
  blurb: "The board on any past day, rebuilt from the activity record",
  intro: { text: [`Every change to a project is already in its record. Play it back puts that record on the board: pick a day and see the work as it stood. Watch ${owner}, ${S.owner.role} (a made-up company), look back over six weeks.`] },
  length: "about two and a half minutes",
  end: "Six weeks of work, as it went, with nothing new collected to show it.",
  sections: [
    opening("playback-in", `${owner} opens the project's board to see how it got here`, "We're nearly done. How did the last six weeks actually go?", `${base}/projects/${S.template.key}/work?layout=board`),
    {
      id: "playback-line",
      title: "Pick a day",
      run: async (s) => {
        await s.say("Play it back is beside the board's other tools");
        await s.click(".wk-add[aria-pressed]", 900);
        await s.say("A line of days opens under the board, with today at its right end");
        await s.hover(".pb-range", 1100);
        await s.say("Left and right step a day; Page Up and Page Down step a week");
        await days(s, -7, 2, 700);
        await s.think("Two weeks ago. Half of this was still open.");
        await s.say("The bar names the day shown. The board can't be changed while it shows the past");
        await s.hover(".pb-now", 1300);
        await days(s, -1, 3, 450);
        await s.say("Under the line: what the record says happened that day, in its own words");
        await s.hover(dayList, 1500);
      },
    },
    {
      id: "playback-moments",
      title: "Step through the moments",
      run: async (s) => {
        await s.say("The marks on the line are moments: a phase reached, a date moved, a milestone done");
        await s.click(".pb button[aria-label='Earlier moment']", 1100);
        await s.click(".pb button[aria-label='Earlier moment']", 1100);
        await s.think("That's when I asked for another week on the exports.");
        await s.say("The line starts where the record does, and says so");
        await days(s, -400, 1, 1200);
        await s.hover(dayList, 1400);
      },
    },
    {
      id: "playback-play",
      title: "Back to today",
      run: async (s) => {
        // A phone shows one column at a time, so its line has no Play (work/playback.css)
        if (phone()) {
          await s.say("On a phone, slide along the days. On a computer, Play runs them for you");
          await days(s, 7, 5, 900);
          await s.say("Back to today returns the board to now, ready to work on");
        } else {
          await s.say("Play runs the days forward from here, and says how long it takes before it starts");
          await s.hover(".pb-play", 900);
          await s.click(".pb-play", 400);
          await s.wait(9000);
          await s.say("Any key or press stops it. Back to today returns the board to now, ready to work on");
        }
        await s.click({ sel: ".pb-bar .btn", text: "Back to today" }, 1200);
        await s.think("So that's how it went. Good to have for the closeout.");
      },
    },
  ],
};


/** Write on the project's page a word at a time, where the cursor is; `line` starts a new line first. The portal takes no
 * focus during a walkthrough, so the words go in through the editor itself, which it keeps on its own box */
async function write(s: Stage, text: string, line = true) {
  const editor = document.querySelector<HTMLElement & { editor?: Editor }>(".page-text")?.editor;
  if (!editor) throw new Error("walkthrough: no page to write on");
  if (line) editor.commands.first(({ commands }) => [() => commands.splitListItem("taskItem"), () => commands.splitBlock()]);
  for (const word of text.split(/(?<= )/)) {
    editor.commands.command(({ tr }) => Boolean(tr.insertText(word)));
    await s.wait(90);
  }
  await s.wait(500);
}


const page: Show = {
  id: "page",
  title: "Write on a project's page",
  blurb: "Notes, lists, and decisions, kept with the project",
  intro: { text: [`Every project has a page of its own, for what doesn't fit on a card: how things work today, who to call, what was agreed on the phone. Watch ${owner}, ${S.owner.role} (a made-up company), write down the plan for the switch.`] },
  length: "about two minutes",
  end: "Written once, where everyone on the project can find it.",
  sections: [
    opening("page-in", `${owner} opens the project to write down what was agreed`, "We settled how the switch will go. I want it somewhere we'll both find it.", `${base}/projects/${S.template.key}/overview`),
    {
      id: "page-write",
      title: "Write it down",
      run: async (s) => {
        await s.say("Page is one of the project's tabs. The project's people and neon1 read and write the same one");
        await s.click('.lens-bar a[href$="/page"]', 900);
        await s.waitFor(".page-text", 8000);
        await s.click(".page-text", 400);
        await s.say("The bar holds what a page needs: headings, lists, a checklist, and a quote");
        await s.click('.page-bar button[aria-label="Heading"]', 400);
        await write(s, "Switching over", false);
        await write(s, "We switch on a Tuesday, after the weekly count.");
        await write(s, "");
        await s.click('.page-bar button[aria-label="Checklist"]', 400);
        await write(s, "Print the old list as a backup", false);
        await write(s, "Tell both locations the day before");
        await s.think("That's everything we said on the call.");
        await s.say("There's no save button: it's kept as it's typed, and two people can write at once");
        await s.hover(".page-text", 1300);
      },
    },
    {
      id: "page-found",
      title: "Find it again",
      run: async (s) => {
        await s.say("The project's Overview shows how the page starts, with a link into it");
        await s.click('.lens-bar a[href$="/overview"]', 900);
        await s.hover(".page-brief", 1600);
        await s.think("neon1 sees it there too.");
      },
    },
  ],
};


export const SHORTS: Show[] = [PREVIEW, JOURNEY, invite, passkey, authenticator, texts, calendar, page, playback, trin];
