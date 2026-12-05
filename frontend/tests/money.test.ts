import { describe, expect, it } from "vitest";
import { money } from "../src/components/Money";

describe("money format", () => {
  it("formats VND with dots and currency", () => {
    expect(money(190000)).toBe("190.000 ₫");
    expect(money(14900000)).toBe("14.900.000 ₫");
    expect(money(0)).toBe("0 ₫");
  });
});
