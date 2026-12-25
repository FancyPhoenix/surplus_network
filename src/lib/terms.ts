/**
 * Server-only loader for `terms.txt` at the project root.
 *
 * The plain-text file is the single source of truth for buyer and shop terms
 * and privacy policies. `next.config.ts` includes it in the server trace so it
 * is available in production builds too.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

export type TermsSection = { title: string; body: string };
export type TermsAudience = "buyers" | "shops";

export type TermsGroup = {
  audience: TermsAudience;
  label: string;
  sections: TermsSection[];
};

export type TermsDocument = {
  lastUpdatedLabel: string;
  groups: TermsGroup[];
};

const AUDIENCE_LABELS: Record<TermsAudience, string> = {
  buyers: "For buyers",
  shops: "For shops",
};

/** Parses the `## Buyers` / `## Shops` and `### Section` headings in terms.txt. */
export function parseTermsText(text: string): TermsDocument {
  const groups: TermsGroup[] = [];
  let lastUpdatedLabel = "";
  let currentGroup: TermsGroup | null = null;
  let currentSection: TermsSection | null = null;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith("# ")) continue;

    const lastUpdated = /^Last updated:\s*(.+)$/i.exec(line);
    if (lastUpdated) {
      lastUpdatedLabel = `Last updated: ${lastUpdated[1]}`;
      continue;
    }

    if (line.startsWith("## ")) {
      const key = line.slice(3).trim().toLowerCase();
      const audience: TermsAudience | null =
        key === "buyers" ? "buyers" : key === "shops" ? "shops" : null;
      currentGroup = audience
        ? { audience, label: AUDIENCE_LABELS[audience], sections: [] }
        : null;
      if (currentGroup) groups.push(currentGroup);
      currentSection = null;
      continue;
    }

    if (line.startsWith("### ") && currentGroup) {
      currentSection = { title: line.slice(4).trim(), body: "" };
      currentGroup.sections.push(currentSection);
      continue;
    }

    if (currentSection) {
      currentSection.body = currentSection.body
        ? `${currentSection.body.replace(/\s+$/, "")} ${line}`
        : line;
    }
  }

  for (const group of groups) {
    for (const section of group.sections) section.body = section.body.trim();
  }

  return { lastUpdatedLabel, groups };
}

export function getTermsDocument(): TermsDocument {
  return parseTermsText(readFileSync(join(process.cwd(), "terms.txt"), "utf8"));
}

/** The sections for one audience (buyers or shops), plus the last-updated label. */
export function getTermsFor(audience: TermsAudience): {
  label: string;
  lastUpdatedLabel: string;
  sections: TermsSection[];
} {
  const doc = getTermsDocument();
  const group = doc.groups.find((entry) => entry.audience === audience);
  return {
    label: group?.label ?? AUDIENCE_LABELS[audience],
    lastUpdatedLabel: doc.lastUpdatedLabel,
    sections: group?.sections ?? [],
  };
}
