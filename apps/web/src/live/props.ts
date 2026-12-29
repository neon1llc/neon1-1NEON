// apps/web/src/live/props.ts - The pretend world around the portal that the short demos need: the owner's
// mail, her phone (an authenticator app and her texts), and the browser's own passkey prompt. Each
// is a plain window drawn over the portal, filled with what 1NEON really sent: the emails come from
// the in-browser API's outbox, rendered from the same templates real mail uses.


import { MailWindow as Mailbox } from "@neon1llc/portal/walkthrough";
import * as OTPAuth from "otpauth";
import { MAIL_FROM, MARK } from "../../../api/src/mail.ts";


/** The owner's mail, from 1NEON's real sender. The mark in an email is the same picture from this site: the page may only show its own
 * images, so the address neon1.tech gives mail apps becomes this site's own copy of it */
export class MailWindow extends Mailbox {
  constructor(owner: string) {
    super(owner, { ...MAIL_FROM, image: (src) => (src === MARK ? new URL(MARK).pathname : undefined) });
  }
}


// --- The phone ------------------------------------------------------------------------


/**
 * The owner's phone, at the side of the screen (sliding up over the page on a phone-sized screen): an
 * authenticator app that shows the real current code for a key, or her text messages.
 */
export class Phone {
  readonly el: HTMLDivElement;
  private screen: HTMLDivElement;
  private timer?: number;
  constructor() {
    this.el = document.createElement("div");
    this.el.className = "live-prop live-phone";
    this.el.setAttribute("aria-label", "The owner's phone (part of the demo)");
    this.el.innerHTML = `<div class="ph-notch"></div><div class="ph-screen"></div>`;
    this.screen = this.el.querySelector(".ph-screen")!;
    document.body.append(this.el);
    requestAnimationFrame(() => this.el.classList.add("on"));
  }
  /** The authenticator app before anything is added: a button to scan */
  scanner() {
    clearInterval(this.timer);
    this.screen.innerHTML = `<div class="ph-app"><p class="ph-title">Authenticator</p><div class="ph-empty"><span>No accounts yet</span><button type="button" class="ph-btn">Scan a QR code</button></div></div>`;
  }
  /** The camera, aimed at the QR code on screen */
  camera() {
    this.screen.innerHTML = `<div class="ph-cam"><div class="ph-frame"><i></i><i></i><i></i><i></i></div><p>Point at the QR code</p></div>`;
  }
  /** The account added: its code now, and a ring that empties as the 30 seconds run out */
  authenticator(secret: string, label: string) {
    const totp = new OTPAuth.TOTP({ issuer: "neon1", algorithm: "SHA1", digits: 6, period: 30, secret: OTPAuth.Secret.fromBase32(secret) });
    this.screen.innerHTML = `<div class="ph-app"><p class="ph-title">Authenticator</p><div class="ph-acct"><span class="ph-iss">neon1</span><span class="ph-lbl"></span><span class="ph-code"></span><span class="ph-ring"></span></div></div>`;
    this.screen.querySelector(".ph-lbl")!.textContent = label;
    const tickNow = () => {
      const code = totp.generate();
      this.screen.querySelector(".ph-code")!.textContent = `${code.slice(0, 3)} ${code.slice(3)}`;
      const left = 30 - (Math.floor(Date.now() / 1000) % 30);
      (this.screen.querySelector(".ph-ring") as HTMLElement).style.setProperty("--left", String(left / 30));
    };
    tickNow();
    clearInterval(this.timer);
    this.timer = window.setInterval(tickNow, 1000);
  }
  /** The code the app shows right now, digits only */
  code() {
    return (this.screen.querySelector(".ph-code")?.textContent ?? "").replace(/\D/g, "");
  }
  /** The code's element, for the cursor to look at */
  codeEl() {
    return this.screen.querySelector<HTMLElement>(".ph-code, .ph-msg:last-child");
  }
  /** Her texts from 1NEON's number, newest last */
  messages(from: string, bodies: string[]) {
    clearInterval(this.timer);
    this.screen.innerHTML = `<div class="ph-app"><p class="ph-title ph-thread"></p><div class="ph-msgs"></div></div>`;
    this.screen.querySelector(".ph-thread")!.textContent = from;
    const box = this.screen.querySelector(".ph-msgs")!;
    for (const b of bodies) {
      const m = document.createElement("p");
      m.className = "ph-msg";
      m.textContent = b;
      box.append(m);
    }
  }
  /** Put the phone down */
  async close() {
    clearInterval(this.timer);
    this.el.classList.remove("on");
    await new Promise((r) => setTimeout(r, 260));
    this.el.remove();
  }
}


export { fakePasskeys } from "@neon1llc/portal/walkthrough";
