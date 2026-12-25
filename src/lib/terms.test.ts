import { describe, expect, it } from "vitest";
import { parseTermsText } from "./terms";

const SAMPLE = `# Surplus Network — Terms & Privacy
Last updated: 25 December 2026

## Buyers

### Pick-up and payment
Pick up your food before the listed time.
Pay at the shop counter.

### Privacy for buyers
We store your email and location.

## Shops

### Food safety
Your shop is responsible for the food it lists.
`;

describe("parseTermsText", () => {
  it("splits buyer and shop sections and preserves the last-updated label", () => {
    const doc = parseTermsText(SAMPLE);
    expect(doc.lastUpdatedLabel).toBe("Last updated: 25 December 2026");
    expect(doc.groups.map((group) => group.audience)).toEqual(["buyers", "shops"]);

    const [buyers, shops] = doc.groups;
    expect(buyers.label).toBe("For buyers");
    expect(buyers.sections).toEqual([
      {
        title: "Pick-up and payment",
        body: "Pick up your food before the listed time. Pay at the shop counter.",
      },
      {
        title: "Privacy for buyers",
        body: "We store your email and location.",
      },
    ]);
    expect(shops.sections).toEqual([
      { title: "Food safety", body: "Your shop is responsible for the food it lists." },
    ]);
  });

  it("handles CRLF and empty documents", () => {
    expect(parseTermsText("").groups).toEqual([]);
    expect(parseTermsText("## Buyers\r\n\r\n### Rules\r\nBe kind.\r\n").groups[0].sections).toEqual([
      { title: "Rules", body: "Be kind." },
    ]);
  });
});
