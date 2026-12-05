import { describe, expect, it } from "vitest";
import { FREE_SHIPPING_FROM, SHIPPING_FEE } from "../src/pages/Cart";

describe("shipping display", () => {
  it("matches the backend rules", () => {
    expect(FREE_SHIPPING_FROM).toBe(500_000);
    expect(SHIPPING_FEE).toBe(30_000);
  });
});
