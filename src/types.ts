export type ScopeKind = "in" | "out";

export interface ScopeTarget {
  pattern: string;
  kind: ScopeKind;
  note?: string;
}

export interface Engagement {
  name: string;
  platform: string;
  researcherHandle: string;
  trafficHeaderName: string;
  scope: ScopeTarget[];
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface ChecklistCategory {
  id: string;
  label: string;
  severity: string;
  items: ChecklistItem[];
}

export const DEFAULT_ENGAGEMENT: Engagement = {
  name: "New Engagement",
  platform: "Bugcrowd",
  researcherHandle: "",
  trafficHeaderName: "X-Bug-Bounty",
  scope: [
    { pattern: "*.example.com", kind: "in", note: "Replace with real in-scope targets" },
    { pattern: "blog.example.com", kind: "out", note: "Example out-of-scope target" }
  ]
};
