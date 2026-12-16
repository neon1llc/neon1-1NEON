// layout/chaos/fault.js - In the page: lets the chaos test make the in-browser API fail (self.__fault) or answer late (self.__lag).
// The preview's API runs inside the page, so there is no network to cut: a read fails when its request cannot be made.


(() => {
  const Real = Request;
  self.Request = class extends Real {
    constructor(input, init) {
      if (self.__fault && /\/1NEON\/api\//.test(String(input?.url ?? input)) && (init?.method ?? input?.method ?? "GET") === "GET") throw new TypeError("Failed to fetch");
      super(input, init);
    }
  };
  const text = Response.prototype.text;
  Response.prototype.text = async function () { if (self.__lag) await new Promise((r) => setTimeout(r, self.__lag)); return text.call(this); };
})();
