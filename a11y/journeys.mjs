// a11y/journeys.mjs - Long flows in the demo, start to finish, by keyboard alone: each control is reached with
// Tab, checked for a visible focus ring that nothing covers, and worked with keys. Also records what a screen
// reader would be told after each step: live regions, the window that takes focus, and the names in the
// accessibility tree. It is not a real screen reader.
// The live run makes a Quick list in a test client and archives it.
// Usage: STATE=op.json npm run a11y:journeys
// Usage: npm run build --workspace @1neon/web && npm run a11y:journeys [-- --only create,pay --verbose]


import { chromium } from "playwright";
import { serve } from "./serve.mjs";


const O = "/1NEON/demo/o/harborline-outfitters";
const PRIYA = "priya@harborlineoutfitters.example";
const PRADEEP = "pradeep@neon1.tech";
const arg = (name) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : ""; };
const only = arg("only").split(",").filter(Boolean);
const verbose = process.argv.includes("--verbose");
// STATE, a signed-in operator's storage state, runs the live journey on a test client of a deployed site instead
const { STATE, BASE = "https://dev.neon1.tech", ORG = "pickle-works-test" } = process.env;

const site = STATE ? { base: BASE, close: () => {} } : await serve();
const browser = await chromium.launch();
const failures = [];


// Everything announced since the last read: text put into a live region
const listen = () => {
  window.__said = [];
  const seen = new WeakMap();
  new MutationObserver(() => {
    for (const el of document.querySelectorAll("[aria-live], [role=status], [role=alert]")) {
      const text = el.textContent.trim().replace(/\s+/g, " ").slice(0, 160);
      if (text && seen.get(el) !== text) window.__said.push(text);
      seen.set(el, text);
    }
  }).observe(document, { subtree: true, childList: true, characterData: true });
};

// One person at one keyboard; the demo's data stays in this context across page loads and people
class Keys {
  constructor(page, name) { this.page = page; this.name = name; this.step = ""; }
  async as(email, path) {
    await this.page.goto(`${site.base}/1NEON/demo`);
    await this.page.evaluate((e) => localStorage.setItem("1neon.devUser", e), email);
    await this.go(path);
  }
  async go(path) {
    await this.page.goto(site.base + path);
    await this.page.waitForLoadState("networkidle");
    await this.page.waitForTimeout(400);
    await this.dismiss();
    await this.named(path);
  }
  // The accessibility tree a screen reader walks: every control in it has a name
  async named(where) {
    const tree = await this.page.locator("body").ariaSnapshot();
    const bare = tree.split("\n").filter((l) => /^\s*- (button|link|textbox|combobox|checkbox|radio|menuitem|menuitemradio|tab|switch|spinbutton|searchbox|dialog|progressbar)( \[[^\]]*\])*:?\s*$/.test(l));
    if (bare.length) this.fail(`unnamed in the accessibility tree at ${where}: ${[...new Set(bare.map((l) => l.trim()))].join(", ")}`);
  }
  // A first visit's welcome is closed the way anyone would
  async dismiss() {
    if (await this.page.locator("dialog[open], [role=dialog]").filter({ hasText: /welcome|tour/i }).count()) await this.page.keyboard.press("Escape");
  }
  // Tab until the control has focus
  async reach(target, what) {
    this.step = what;
    const el = target.first();
    await el.waitFor({ state: "visible", timeout: 8000 }).catch(() => { throw new Error(`not on the page: ${what}`); });
    const has = () => el.evaluate((n) => n === document.activeElement);
    // A field the page focused itself shows its caret and border, without the keyboard ring
    const given = (await has()) && (await el.evaluate((n) => n.matches("input[type=text], input:not([type]), textarea")));
    for (let i = 0; !(await has()); i++) {
      if (i > 250) throw new Error(`not reachable by Tab: ${what}`);
      await this.page.keyboard.press("Tab");
    }
    await this.page.waitForTimeout(60);
    const seen = await el.evaluate((n) => {
      // The ring may be drawn by the control, or by the row or label around it
      let ring = false;
      for (let at = n, i = 0; at && i < 4; at = at.parentElement, i++) {
        const s = getComputedStyle(at);
        if ((s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (i === 0 && s.boxShadow !== "none")) ring = true;
      }
      const r = (n.closest("label") ?? n).getBoundingClientRect();
      const pts = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 3, r.top + 3], [r.right - 3, r.bottom - 3], [r.right - 3, r.top + 3], [r.left + 3, r.bottom - 3]];
      const clear = pts.some(([x, y]) => { const t = document.elementFromPoint(x, y); return t && (n.contains(t) || t.contains(n) || t.closest("label")?.contains(n)); });
      return { ring, clear };
    });
    if (!seen.ring && !given) this.fail(`no visible focus on ${what}`);
    if (!seen.clear) this.fail(`focus hidden behind something on ${what}`);
    return el;
  }
  button(name, scope = this.page) { return scope.getByRole("button", { name }); }
  async press(target, what, key = "Enter") {
    await this.reach(target, what);
    await this.page.evaluate(() => { window.__said = []; });
    await this.page.keyboard.press(key);
    await this.page.waitForTimeout(700);
    if (await this.page.evaluate(() => document.activeElement === document.body)) this.fail(`focus is lost after ${what}`);
    await this.named(`after ${what}`);
  }
  async type(target, what, text) {
    await this.reach(target, what);
    await this.page.keyboard.press("ControlOrMeta+a");
    await this.page.keyboard.type(text);
  }
  async tick(target, what) {
    await this.reach(target, what);
    if (!(await target.first().isChecked())) await this.page.keyboard.press("Space");
  }
  // What was just announced, or the window that took focus, has to carry these words
  async told(words, what) {
    await this.page.waitForTimeout(300);
    const said = await this.page.evaluate(() => [...window.__said, document.activeElement?.closest("dialog, [role=dialog], [role=alertdialog]")?.textContent ?? ""].join(" | "));
    if (verbose) console.log(`    heard after ${what}: ${said.slice(0, 200)}`);
    if (!words.test(said)) this.fail(`nothing announced after ${what} (wanted ${words})`);
  }
  async shows(text, what) {
    await this.page.getByText(text).first().waitFor({ timeout: 8000 }).catch(() => { throw new Error(`did not happen: ${what}`); });
  }
  fail(message) { failures.push(`${this.name}: ${message}`); }
}


// The authorization is agreed, and the demo saves Stripe's test card without a page
async function saveCard(k) {
  await k.press(k.button("Save a card or bank account"), "Save a card or bank account");
  await k.tick(k.page.getByRole("checkbox", { name: /I agree to this authorization/ }), "agree to the authorization");
  await k.press(k.button("Continue to Stripe"), "Continue to Stripe");
  await k.shows(/4242/, "the card is saved");
  await k.told(/Saved/, "saving the card");
}


const JOURNEYS = {
  // New project with every property set from the keyboard
  async create(k) {
    await k.as(PRIYA, `${O}/projects`);
    await k.press(k.page.getByRole("link", { name: "New project" }), "New project");
    await k.type(k.page.getByLabel("Project name"), "Project name", "Keyboard only project");
    await k.type(k.page.getByLabel(/Summary/), "Summary", "Made without a mouse");
    await k.press(k.button(/^Type:/), "Type menu");
    await k.press(k.page.getByRole("menuitemradio", { name: /Network/ }), "a type");
    await k.press(k.button("Create project"), "Create project");
    await k.shows("Keyboard only project", "the new project opens");
    await k.told(/created/, "Create project");
  },

  // A Quick list: make it, add a task, tick it off
  async quicklist(k) {
    await k.as(PRIYA, `${O}/projects/new`);
    await k.type(k.page.getByLabel("Project name"), "Project name", "Shop checklist");
    await k.press(k.button(/^Workflow:/), "Workflow menu");
    await k.press(k.page.getByRole("menuitemradio", { name: /Quick list/ }), "Quick list");
    await k.press(k.button("Create project"), "Create project");
    await k.shows("Shop checklist", "the Quick list opens");
    const at = new URL(k.page.url()).pathname;
    // neon1 adds the step and ticks it off
    await k.as(PRADEEP, `${at}/work`);
    await k.type(k.page.getByRole("textbox", { name: "Add a task" }), "Add a task", "Order receipt paper");
    await k.page.keyboard.press("Enter");
    await k.shows("Order receipt paper", "the task is added");
    await k.press(k.button("Mark done: Order receipt paper"), "Mark done");
    await k.told(/done|Order receipt paper|saved|moved/i, "ticking it");
  },

  // Sign: approve a change with initials, then an option of the issued proposal
  async sign(k) {
    await k.as(PRIYA, `${O}/projects/SEC-1/execute`);
    await k.type(k.page.getByRole("textbox", { name: /initials/i }), "initials", "PR");
    await k.press(k.button("Approve with initials"), "Approve with initials");
    await k.shows(/Approved by Priya|approved/i, "the change is approved");
    await k.told(/approv/i, "approving the change");
    await k.go(`${O}/projects/FLOW-1/needs`);
    await k.press(k.button("Approve this option").nth(1), "Approve this option");
    await k.type(k.page.getByRole("textbox", { name: "Type your full name to sign" }), "full name", "Priya Raman");
    await k.tick(k.page.getByRole("checkbox", { name: /I agree to sign electronically/ }), "agree to sign");
    await k.press(k.button(/^Sign and approve/), "Sign and approve");
    await k.shows(/Approved by Priya|Approved:/, "the option is approved");
    await k.told(/approv/i, "signing");
  },

  // Save a card on the agreement, then pay an open invoice
  async pay(k) {
    await k.as(PRIYA, `${O}/agreement`);
    await saveCard(k);
    await k.go(`${O}/projects/SEC-1/execute`);
    await k.press(k.button("Pay $180.00"), "Pay the invoice");
    await k.press(k.button("Fill in a test card"), "Fill in a test card");
    await k.press(k.page.getByRole("dialog").getByRole("button", { name: "Pay $180.00" }), "Pay in the payment window");
    await k.shows(/Paid|Payment received/, "the payment lands");
    await k.told(/paid|payment/i, "paying");
  },

  // Invoices filed in Files: open one from the list, then upload a file
  async files(k) {
    await k.as(PRIYA, `${O}/documents`);
    await k.press(k.page.getByRole("link", { name: "INV-SEC-1-01" }), "an invoice in Files");
    await k.shows("INV-SEC-1-01", "the invoice opens");
    await k.go(`${O}/documents`);
    const chooser = k.page.waitForEvent("filechooser", { timeout: 8000 });
    await k.press(k.button("Drop files here, or choose"), "choose a file");
    await (await chooser).setFiles({ name: "stock-export.csv", mimeType: "text/csv", buffer: Buffer.from("item,count\nshell,4\n") });
    await k.shows("stock-export.csv", "the file is listed");
    await k.told(/upload|stock-export/i, "uploading");
  },

  // Quick fix, then neon1 grows it into a project
  async quickfix(k) {
    await k.as(PRIYA, `${O}/projects/new`);
    await k.type(k.page.getByLabel("Project name"), "Project name", "Printer will not print");
    await k.press(k.button(/^Type:/), "Type menu");
    await k.press(k.page.getByRole("menuitemradio", { name: /Quick fix/ }), "Quick fix");
    await k.type(k.page.getByLabel("What's wrong?"), "What's wrong", "Receipts stopped printing");
    await k.press(k.button("Create project"), "Create project");
    await k.shows("Printer will not print", "the quick fix opens");
    const at = new URL(k.page.url()).pathname.replace(/(\/overview)?$/, "/needs");
    // neon1 writes the price and issues the quote, the client signs it, then neon1 grows it
    await k.as(PRADEEP, at);
    await k.type(k.page.getByLabel("Rate an hour ($)"), "rate an hour", "150");
    await k.press(k.button("Quote and issue"), "Quote and issue");
    await k.as(PRIYA, at);
    // A quick fix is charged to a saved card, so that comes before the approval
    await saveCard(k);
    await k.press(k.button("Approve the quote"), "Approve the quote");
    await k.type(k.page.getByRole("textbox", { name: "Type your full name to sign" }), "full name", "Priya Raman");
    await k.tick(k.page.getByRole("checkbox", { name: /I agree to sign electronically/ }), "agree to sign");
    await k.press(k.button(/^Sign and approve/), "Sign and approve");
    await k.told(/approv/i, "signing the quote");
    await k.as(PRADEEP, at);
    await k.press(k.button("Grow into a project"), "Grow into a project");
    await k.press(k.page.getByRole("dialog").getByRole("button", { name: "Grow into a project" }), "confirm the growth");
    await k.told(/Now a project/, "growing it");
  },
};


// The Quick list on the deployed portal: real sign-in, real API
const LIVE = {
  async live(k) {
    const title = `Keyboard run ${new Date().toISOString().slice(0, 16)}`;
    await k.go(`/1NEON/o/${ORG}/projects/new`);
    await k.type(k.page.getByLabel("Project name"), "Project name", title);
    await k.press(k.button(/^Workflow:/), "Workflow menu");
    await k.press(k.page.getByRole("menuitemradio", { name: /Quick list/ }), "Quick list");
    await k.press(k.button("Create project"), "Create project");
    await k.shows(title, "the Quick list opens");
    await k.go(`${new URL(k.page.url()).pathname.replace(/\/(overview)?$/, "")}/work`);
    await k.type(k.page.getByRole("textbox", { name: "Add a task" }), "Add a task", "Order receipt paper");
    await k.page.keyboard.press("Enter");
    await k.shows("Order receipt paper", "the task is added");
    await k.press(k.button("Mark done: Order receipt paper"), "Mark done");
    await k.told(/done/i, "ticking it");
    await k.go(new URL(k.page.url()).pathname.replace(/\/work$/, "/overview"));
    await k.press(k.button("Archive"), "Archive");
    const confirm = k.page.getByRole("dialog").getByRole("button", { name: /Archive/ });
    if (await confirm.count()) await k.press(confirm, "confirm the archive");
  },
};


for (const [name, run] of Object.entries(STATE ? LIVE : JOURNEYS)) {
  if (only.length && !only.includes(name)) continue;
  const context = await browser.newContext({ storageState: STATE, viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  await context.addInitScript(listen);
  const page = await context.newPage();
  page.on("pageerror", (e) => failures.push(`${name}: page error ${e.message}`));
  const k = new Keys(page, name);
  const before = failures.length;
  try {
    await run(k);
  } catch (e) {
    failures.push(`${name}: stopped at "${k.step}": ${e.message.split("\n")[0]}`);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` }).catch(() => {});
    if (verbose) console.log((await page.locator("main").ariaSnapshot().catch(() => "")).slice(0, 2500));
  }
  console.log(`${failures.length === before ? "ok  " : "FAIL"} ${name}`);
  await context.close();
}
await browser.close();
site.close();
for (const line of failures) console.log(line);
console.log(`\n${failures.length ? "FAIL" : "PASS"}: ${failures.length} findings`);
process.exitCode = failures.length ? 1 : 0;
