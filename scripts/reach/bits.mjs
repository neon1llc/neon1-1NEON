// scripts/reach/bits.mjs - How a reach map holds a list of numbers: a base64 row of bits.


/** A list of numbers under `size` as a base64 row of bits, and back */
export const pack = (list, size) => { const b = Buffer.alloc(Math.ceil(size / 8)); for (const i of list) b[i >> 3] |= 1 << (i & 7); return b.toString("base64"); };
export const unpack = (text) => { const b = Buffer.from(text, "base64"), out = new Set(); b.forEach((x, i) => { for (let j = 0; j < 8; j++) if (x >> j & 1) out.add(i * 8 + j); }); return out; };
