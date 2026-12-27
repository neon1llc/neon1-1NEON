// apps/api/src/sender-network.test.ts - One home connection counts as one sender on the public forms.

import { describe, expect, it } from "vitest";
import { network } from "./lib/edge.ts";

describe("network", () => {
  it("counts an IPv6 /64 as one sender, however it's written", () => {
    expect(network("2001:db8:1:2::1")).toBe(network("2001:0DB8:0001:0002:ffff:ffff:ffff:ffff"));
    expect(network("2001:db8:1:2::1")).not.toBe(network("2001:db8:1:3::1"));
  });
  it("keeps IPv4 addresses apart, mapped or plain", () => {
    expect(network("::ffff:203.0.113.7")).toBe("203.0.113.7");
    expect(network("203.0.113.7")).not.toBe(network("203.0.113.8"));
    expect(network("unknown")).toBe("unknown");
  });
});
