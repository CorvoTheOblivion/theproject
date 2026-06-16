import { Engagement } from "./types";

export interface FindingMeta {
  title: string;
  target: string;
  severity: string;
  vrtCategory: string;
}

export function buildReport(engagement: Engagement, meta: FindingMeta): string {
  const date = new Date().toISOString().slice(0, 10);
  const handle = engagement.researcherHandle || "<your-handle>";
  return `# ${meta.title}

- **Engagement:** ${engagement.name}
- **Platform:** ${engagement.platform}
- **Researcher:** ${handle}
- **Date:** ${date}
- **Target:** ${meta.target}
- **Severity (self-assessed):** ${meta.severity}
- **VRT category:** ${meta.vrtCategory}

> Traffic identification header used during testing:
> \`${engagement.trafficHeaderName}: ${handle}\`

## Summary

Briefly describe the vulnerability in one or two sentences.

## Affected asset / endpoint

- URL / endpoint:
- Parameter / component:
- Authentication required: (yes/no, which role)

## Steps to reproduce

1.
2.
3.

## Proof of concept

\`\`\`http
# Paste the minimal request(s) that demonstrate the issue.
# Include the traffic identification header.
${engagement.trafficHeaderName}: ${handle}
\`\`\`

## Impact

Describe the concrete security impact: what an attacker can achieve and why it matters.

## Remediation

Suggested fix(es).

## Evidence

- Screenshots / response excerpts:

## Notes

- [ ] Confirmed target is in scope
- [ ] Avoided accessing other users' data without consent
- [ ] No automated mass-request / stress testing performed
`;
}

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "finding";
}
