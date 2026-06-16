import { ChecklistCategory } from "./types";

/**
 * A methodology checklist loosely aligned with the Bugcrowd Vulnerability Rating
 * Taxonomy (VRT). These are reminders of classes of issues to manually and
 * ethically test for on authorized targets - not automated probes.
 */
export const DEFAULT_CHECKLIST: ChecklistCategory[] = [
  {
    id: "recon",
    label: "Recon & Mapping",
    severity: "Prep",
    items: [
      { id: "recon-scope", label: "Confirm targets are in scope before any testing", done: false },
      { id: "recon-header", label: "Set traffic identification header (X-Bug-Bounty)", done: false },
      { id: "recon-creds", label: "Register required test accounts per program rules", done: false },
      { id: "recon-map", label: "Map application surface, roles, and features", done: false },
      { id: "recon-js", label: "Review client-side JS for endpoints and logic", done: false }
    ]
  },
  {
    id: "p1",
    label: "P1 - Critical",
    severity: "P1",
    items: [
      { id: "p1-rce", label: "Remote Code Execution", done: false },
      { id: "p1-sqli", label: "SQL Injection (sensitive data)", done: false },
      { id: "p1-authn", label: "Authentication bypass to sensitive functionality", done: false },
      { id: "p1-ssrf", label: "SSRF reaching internal services / metadata", done: false }
    ]
  },
  {
    id: "p2",
    label: "P2 - High",
    severity: "P2",
    items: [
      { id: "p2-storedxss", label: "Stored XSS affecting other users", done: false },
      { id: "p2-idor", label: "IDOR / broken object-level authorization", done: false },
      { id: "p2-authz", label: "Privilege escalation", done: false },
      { id: "p2-ssrf", label: "SSRF (limited / blind)", done: false }
    ]
  },
  {
    id: "p3",
    label: "P3 - Medium",
    severity: "P3",
    items: [
      { id: "p3-reflectedxss", label: "Reflected XSS (authenticated impact)", done: false },
      { id: "p3-csrf", label: "CSRF on sensitive actions", done: false },
      { id: "p3-redirect", label: "Open redirect with impact", done: false },
      { id: "p3-logic", label: "Business logic flaw", done: false }
    ]
  },
  {
    id: "p4",
    label: "P4 - Low",
    severity: "P4",
    items: [
      { id: "p4-headers", label: "Security misconfiguration with impact", done: false },
      { id: "p4-info", label: "Sensitive information disclosure", done: false }
    ]
  },
  {
    id: "report",
    label: "Reporting",
    severity: "Wrap-up",
    items: [
      { id: "report-repro", label: "Write clear, minimal reproduction steps", done: false },
      { id: "report-impact", label: "Describe concrete security impact", done: false },
      { id: "report-remediation", label: "Suggest remediation", done: false },
      { id: "report-evidence", label: "Attach evidence (request/response, screenshots)", done: false }
    ]
  }
];
