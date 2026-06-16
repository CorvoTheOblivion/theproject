import { Engagement, ScopeTarget } from "./types";

export interface ScopeResult {
  inScope: boolean;
  matched?: ScopeTarget;
  reason: string;
}

function extractHost(input: string): string {
  const value = input.trim();
  try {
    if (/^[a-z]+:\/\//i.test(value)) {
      return new URL(value).hostname.toLowerCase();
    }
    // Allow scheme-less input like "api.example.com/path".
    return new URL(`https://${value}`).hostname.toLowerCase();
  } catch {
    return value.toLowerCase();
  }
}

function patternToRegExp(pattern: string): RegExp {
  const host = extractHost(pattern);
  // Escape regex special chars except '*', then translate '*' -> subdomain match.
  const escaped = host.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  const wildcarded = escaped.replace(/\*/g, "[a-z0-9-]+(?:\\.[a-z0-9-]+)*");
  return new RegExp(`^${wildcarded}$`, "i");
}

export function checkScope(engagement: Engagement, input: string): ScopeResult {
  const host = extractHost(input);

  // Out-of-scope rules take precedence over in-scope matches.
  const outMatch = engagement.scope
    .filter((t) => t.kind === "out")
    .find((t) => patternToRegExp(t.pattern).test(host));
  if (outMatch) {
    return {
      inScope: false,
      matched: outMatch,
      reason: `Matches OUT-of-scope rule: ${outMatch.pattern}`
    };
  }

  const inMatch = engagement.scope
    .filter((t) => t.kind === "in")
    .find((t) => patternToRegExp(t.pattern).test(host));
  if (inMatch) {
    return {
      inScope: true,
      matched: inMatch,
      reason: `Matches in-scope rule: ${inMatch.pattern}`
    };
  }

  return {
    inScope: false,
    reason: "No in-scope rule matched. Treat as OUT of scope until confirmed."
  };
}
