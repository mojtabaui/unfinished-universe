export type Step = { label: string; body: string };

/**
 * Case study text is written as "Intro: (1) Label: detail; (2) ...".
 * This splits it so the page can draw the steps instead of printing a wall of text.
 */
export function parseSteps(text: string): { intro: string; steps: Step[] } {
  const parts = text.split(/\s*\((\d)\)\s*/);
  if (parts.length < 5) return { intro: text, steps: [] };

  const steps: Step[] = [];
  for (let i = 2; i < parts.length; i += 2) {
    const raw = parts[i].replace(/[;.]\s*$/, "").trim();
    const colon = raw.indexOf(": ");
    const hasLabel = colon > 0 && colon < 42;
    const label = hasLabel ? raw.slice(0, colon) : "";
    const body = hasLabel ? raw.slice(colon + 2) : raw;
    steps.push({ label, body: body.charAt(0).toUpperCase() + body.slice(1) });
  }
  return { intro: parts[0].replace(/:\s*$/, ".").trim(), steps };
}
