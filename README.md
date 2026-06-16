# Bug Bounty Workbench

A VS Code extension that helps you stay **organized, in-scope, and report-ready** while doing
authorized bug bounty research. It is a *workflow* tool — it does **not** scan, probe, fuzz,
exploit, or send any traffic to any target. All testing remains a manual, deliberate activity
that you perform with your own tools, under the program's rules and safe harbor.

## Why this instead of an "auto bug finder"

There is no button that automatically and safely produces a *confirmed* vulnerability on a live
third-party target:

- The only way to turn a "potential" finding into a "confirmed" one is to actually exploit it,
  which crosses from scanning into attacking.
- Mass automated requests are explicitly forbidden by most programs (e.g. eToro's Bugcrowd rules:
  *"Usage of automated tooling in order to send a massive amount of requests including Stress
  Testing is strictly forbidden"*) and get researchers removed.
- Scanner output is *potential* findings; triagers reject mass-scanner noise and duplicates.

What actually earns rewards is manual skill plus a tight workflow. This extension supports the
workflow.

## Features

- **Scope tracker** — keep in-scope and out-of-scope targets in a sidebar; data is stored in
  `.bugbounty/engagement.json`.
- **Scope checker** — paste a URL/hostname and instantly see whether it matches your in-scope or
  out-of-scope rules (out-of-scope rules take precedence). Wildcards like `*.example.com` are
  supported.
- **VRT-aligned methodology checklist** — reminders of issue classes (P1–P4) to manually and
  ethically test for, with progress tracking.
- **Finding report generator** — scaffolds a clean Bugcrowd-style markdown report with repro
  steps, impact, remediation, and an ethics checklist. Warns if the target looks out of scope.
- **Traffic-identification header helper** — one click to copy `X-Bug-Bounty: <handle>` for your
  proxy/requests, plus markdown snippets (`bbreport`, `bbheader`, `bbrepro`).
- **Recon notes** — a structured `recon.md` to keep authorized recon tidy.

## Getting started

1. Open the folder where you want to track an engagement.
2. Run **Bug Bounty: Initialize Engagement** from the Command Palette.
3. Edit `.bugbounty/engagement.json` to enter the real in-scope / out-of-scope targets from the
   program brief.
4. Use the **Bug Bounty Workbench** sidebar to track scope, work the checklist, and create
   findings.

## Develop / run locally

```bash
npm install
npm run esbuild     # bundle once
# Press F5 in VS Code (Run Extension) to launch an Extension Development Host
npm run lint
npm run test-compile
```

## Scope of responsibility

This tool helps you organize legitimate, authorized research. You are responsible for staying
within program scope and rules, only testing assets you are authorized to test, and never
accessing other users' data. Nothing here automates attacks.

## License

MIT
