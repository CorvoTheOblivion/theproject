"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/extension.ts
var extension_exports = {};
__export(extension_exports, {
  activate: () => activate,
  deactivate: () => deactivate
});
module.exports = __toCommonJS(extension_exports);
var vscode5 = __toESM(require("vscode"));

// src/scopeView.ts
var vscode2 = __toESM(require("vscode"));

// src/storage.ts
var vscode = __toESM(require("vscode"));

// src/types.ts
var DEFAULT_ENGAGEMENT = {
  name: "New Engagement",
  platform: "Bugcrowd",
  researcherHandle: "",
  trafficHeaderName: "X-Bug-Bounty",
  scope: [
    { pattern: "*.example.com", kind: "in", note: "Replace with real in-scope targets" },
    { pattern: "blog.example.com", kind: "out", note: "Example out-of-scope target" }
  ]
};

// src/checklistData.ts
var DEFAULT_CHECKLIST = [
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

// src/storage.ts
var ROOT_DIR = ".bugbounty";
var ENGAGEMENT_FILE = "engagement.json";
var CHECKLIST_FILE = "checklist.json";
var FINDINGS_DIR = "findings";
var RECON_FILE = "recon.md";
function getWorkspaceFolder() {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders || folders.length === 0) {
    return void 0;
  }
  return folders[0];
}
function rootUri() {
  const folder = getWorkspaceFolder();
  if (!folder) {
    return void 0;
  }
  return vscode.Uri.joinPath(folder.uri, ROOT_DIR);
}
function findingsUri() {
  const root = rootUri();
  return root ? vscode.Uri.joinPath(root, FINDINGS_DIR) : void 0;
}
function reconUri() {
  const root = rootUri();
  return root ? vscode.Uri.joinPath(root, RECON_FILE) : void 0;
}
async function exists(uri) {
  try {
    await vscode.workspace.fs.stat(uri);
    return true;
  } catch {
    return false;
  }
}
async function ensureDir(uri) {
  await vscode.workspace.fs.createDirectory(uri);
}
async function readJson(uri) {
  if (!await exists(uri)) {
    return void 0;
  }
  const bytes = await vscode.workspace.fs.readFile(uri);
  return JSON.parse(Buffer.from(bytes).toString("utf8"));
}
async function writeJson(uri, value) {
  const text = JSON.stringify(value, null, 2);
  await vscode.workspace.fs.writeFile(uri, Buffer.from(text, "utf8"));
}
async function loadEngagement() {
  const root = rootUri();
  if (!root) {
    return void 0;
  }
  const uri = vscode.Uri.joinPath(root, ENGAGEMENT_FILE);
  return await readJson(uri) ?? void 0;
}
async function saveEngagement(engagement) {
  const root = rootUri();
  if (!root) {
    throw new Error("No workspace folder open.");
  }
  await ensureDir(root);
  await writeJson(vscode.Uri.joinPath(root, ENGAGEMENT_FILE), engagement);
}
async function loadChecklist() {
  const root = rootUri();
  if (!root) {
    return structuredClone(DEFAULT_CHECKLIST);
  }
  const uri = vscode.Uri.joinPath(root, CHECKLIST_FILE);
  const existing = await readJson(uri);
  return existing ?? structuredClone(DEFAULT_CHECKLIST);
}
async function saveChecklist(checklist) {
  const root = rootUri();
  if (!root) {
    throw new Error("No workspace folder open.");
  }
  await ensureDir(root);
  await writeJson(vscode.Uri.joinPath(root, CHECKLIST_FILE), checklist);
}
async function initEngagementFiles(engagement) {
  const root = rootUri();
  if (!root) {
    throw new Error("No workspace folder open.");
  }
  await ensureDir(root);
  await saveEngagement(engagement);
  await saveChecklist(structuredClone(DEFAULT_CHECKLIST));
  const findings = findingsUri();
  if (findings) {
    await ensureDir(findings);
  }
  const recon = reconUri();
  if (recon && !await exists(recon)) {
    const header = `# Recon Notes - ${engagement.name}

> Organize your authorized recon here. Keep evidence, scope, and observations tidy.

## Assets

## Endpoints of interest

## Auth / Roles

## Observations
`;
    await vscode.workspace.fs.writeFile(recon, Buffer.from(header, "utf8"));
  }
}
async function listFindings() {
  const dir = findingsUri();
  if (!dir || !await exists(dir)) {
    return [];
  }
  const entries = await vscode.workspace.fs.readDirectory(dir);
  return entries.filter(([name, type]) => type === vscode.FileType.File && name.endsWith(".md")).map(([name]) => vscode.Uri.joinPath(dir, name));
}
async function ensureEngagement() {
  const existing = await loadEngagement();
  if (existing) {
    return existing;
  }
  const engagement = structuredClone(DEFAULT_ENGAGEMENT);
  await initEngagementFiles(engagement);
  return engagement;
}

// src/scopeView.ts
var ScopeItem = class extends vscode2.TreeItem {
  constructor(group, target) {
    super(
      target ? target.pattern : group,
      target ? vscode2.TreeItemCollapsibleState.None : vscode2.TreeItemCollapsibleState.Expanded
    );
    this.group = group;
    this.target = target;
    if (target) {
      this.description = target.note;
      this.tooltip = `${target.kind === "in" ? "In scope" : "Out of scope"}: ${target.pattern}` + (target.note ? `
${target.note}` : "");
      this.iconPath = new vscode2.ThemeIcon(
        target.kind === "in" ? "pass-filled" : "circle-slash",
        new vscode2.ThemeColor(target.kind === "in" ? "testing.iconPassed" : "testing.iconFailed")
      );
      this.contextValue = "scopeTarget";
    } else {
      this.iconPath = new vscode2.ThemeIcon("list-tree");
      this.contextValue = "scopeGroup";
    }
  }
};
var ScopeProvider = class {
  constructor() {
    this._onDidChange = new vscode2.EventEmitter();
    this.onDidChangeTreeData = this._onDidChange.event;
  }
  refresh() {
    this._onDidChange.fire();
  }
  getTreeItem(element) {
    return element;
  }
  async getChildren(element) {
    const engagement = await loadEngagement();
    if (!engagement) {
      const hint = new ScopeItem("Run: Bug Bounty: Initialize Engagement");
      hint.iconPath = new vscode2.ThemeIcon("rocket");
      hint.collapsibleState = vscode2.TreeItemCollapsibleState.None;
      return [hint];
    }
    if (!element) {
      return [new ScopeItem("In scope"), new ScopeItem("Out of scope")];
    }
    const kind = element.group === "In scope" ? "in" : "out";
    return engagement.scope.filter((t) => t.kind === kind).map((t) => new ScopeItem(element.group, t));
  }
};

// src/checklistView.ts
var vscode3 = __toESM(require("vscode"));
var ChecklistNode = class extends vscode3.TreeItem {
  constructor(category, item) {
    super(
      item ? item.label : `${category.label}`,
      item ? vscode3.TreeItemCollapsibleState.None : vscode3.TreeItemCollapsibleState.Collapsed
    );
    this.category = category;
    this.item = item;
    if (item) {
      this.iconPath = new vscode3.ThemeIcon(item.done ? "check" : "circle-large-outline");
      this.contextValue = "checklistItem";
      this.command = {
        command: "bbw.toggleChecklistItem",
        title: "Toggle",
        arguments: [category.id, item.id]
      };
    } else {
      const done = category.items.filter((i) => i.done).length;
      this.description = `${done}/${category.items.length}`;
      this.iconPath = new vscode3.ThemeIcon("checklist");
      this.contextValue = "checklistCategory";
    }
  }
};
var ChecklistProvider = class {
  constructor() {
    this._onDidChange = new vscode3.EventEmitter();
    this.onDidChangeTreeData = this._onDidChange.event;
  }
  refresh() {
    this._onDidChange.fire();
  }
  getTreeItem(element) {
    return element;
  }
  async getChildren(element) {
    const checklist = await loadChecklist();
    if (!element) {
      return checklist.map((c) => new ChecklistNode(c));
    }
    return element.category.items.map((i) => new ChecklistNode(element.category, i));
  }
};

// src/findingsView.ts
var vscode4 = __toESM(require("vscode"));
var path = __toESM(require("path"));
var FindingItem = class extends vscode4.TreeItem {
  constructor(uri) {
    super(path.basename(uri.fsPath), vscode4.TreeItemCollapsibleState.None);
    this.uri = uri;
    this.resourceUri = uri;
    this.iconPath = new vscode4.ThemeIcon("bug");
    this.contextValue = "finding";
    this.command = {
      command: "vscode.open",
      title: "Open Finding",
      arguments: [uri]
    };
  }
};
var FindingsProvider = class {
  constructor() {
    this._onDidChange = new vscode4.EventEmitter();
    this.onDidChangeTreeData = this._onDidChange.event;
  }
  refresh() {
    this._onDidChange.fire();
  }
  getTreeItem(element) {
    return element;
  }
  async getChildren() {
    const findings = await listFindings();
    if (findings.length === 0) {
      const empty = new FindingItem(vscode4.Uri.parse("untitled:No findings yet"));
      empty.label = "No findings yet - run: New Finding Report";
      empty.command = void 0;
      empty.iconPath = new vscode4.ThemeIcon("info");
      empty.contextValue = "empty";
      return [empty];
    }
    return findings.map((u) => new FindingItem(u));
  }
};

// src/scopeMatch.ts
function extractHost(input) {
  let value = input.trim();
  try {
    if (/^[a-z]+:\/\//i.test(value)) {
      return new URL(value).hostname.toLowerCase();
    }
    return new URL(`https://${value}`).hostname.toLowerCase();
  } catch {
    return value.toLowerCase();
  }
}
function patternToRegExp(pattern) {
  const host = extractHost(pattern);
  const escaped = host.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  const wildcarded = escaped.replace(/\*/g, "[a-z0-9-]+(?:\\.[a-z0-9-]+)*");
  return new RegExp(`^${wildcarded}$`, "i");
}
function checkScope(engagement, input) {
  const host = extractHost(input);
  const outMatch = engagement.scope.filter((t) => t.kind === "out").find((t) => patternToRegExp(t.pattern).test(host));
  if (outMatch) {
    return {
      inScope: false,
      matched: outMatch,
      reason: `Matches OUT-of-scope rule: ${outMatch.pattern}`
    };
  }
  const inMatch = engagement.scope.filter((t) => t.kind === "in").find((t) => patternToRegExp(t.pattern).test(host));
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

// src/reportTemplate.ts
function buildReport(engagement, meta) {
  const date = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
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
function slugify(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "finding";
}

// src/extension.ts
var SEVERITIES = ["P1 - Critical", "P2 - High", "P3 - Medium", "P4 - Low"];
function activate(context) {
  const scopeProvider = new ScopeProvider();
  const checklistProvider = new ChecklistProvider();
  const findingsProvider = new FindingsProvider();
  context.subscriptions.push(
    vscode5.window.registerTreeDataProvider("bbw.scope", scopeProvider),
    vscode5.window.registerTreeDataProvider("bbw.checklist", checklistProvider),
    vscode5.window.registerTreeDataProvider("bbw.findings", findingsProvider)
  );
  const refreshAll = () => {
    scopeProvider.refresh();
    checklistProvider.refresh();
    findingsProvider.refresh();
  };
  context.subscriptions.push(
    vscode5.commands.registerCommand("bbw.initEngagement", () => initEngagement(refreshAll)),
    vscode5.commands.registerCommand("bbw.addScopeTarget", () => addScopeTarget(scopeProvider)),
    vscode5.commands.registerCommand("bbw.checkScope", () => checkScopeCommand()),
    vscode5.commands.registerCommand("bbw.refreshScope", () => scopeProvider.refresh()),
    vscode5.commands.registerCommand("bbw.newFinding", () => newFinding(findingsProvider)),
    vscode5.commands.registerCommand("bbw.refreshFindings", () => findingsProvider.refresh()),
    vscode5.commands.registerCommand("bbw.copyTrafficHeader", () => copyTrafficHeader()),
    vscode5.commands.registerCommand("bbw.openReconNotes", () => openReconNotes()),
    vscode5.commands.registerCommand(
      "bbw.toggleChecklistItem",
      (categoryId, itemId) => toggleChecklistItem(categoryId, itemId, checklistProvider)
    )
  );
}
function deactivate() {
}
function requireWorkspace() {
  if (!vscode5.workspace.workspaceFolders || vscode5.workspace.workspaceFolders.length === 0) {
    vscode5.window.showErrorMessage("Bug Bounty Workbench needs an open folder/workspace.");
    return false;
  }
  return true;
}
async function initEngagement(refresh) {
  if (!requireWorkspace()) {
    return;
  }
  const existing = await loadEngagement();
  if (existing) {
    const choice = await vscode5.window.showWarningMessage(
      "An engagement already exists in this workspace. Overwrite it?",
      { modal: true },
      "Overwrite"
    );
    if (choice !== "Overwrite") {
      return;
    }
  }
  const name = await vscode5.window.showInputBox({
    prompt: "Engagement name",
    value: "eToro Managed Bug Bounty Engagement"
  });
  if (name === void 0) {
    return;
  }
  const platform = await vscode5.window.showInputBox({ prompt: "Platform", value: "Bugcrowd" });
  if (platform === void 0) {
    return;
  }
  const handle = await vscode5.window.showInputBox({
    prompt: "Your researcher handle (used for traffic identification header)",
    value: vscode5.workspace.getConfiguration("bugBountyWorkbench").get("researcherHandle", "")
  });
  if (handle === void 0) {
    return;
  }
  const engagement = {
    ...structuredClone(DEFAULT_ENGAGEMENT),
    name: name || DEFAULT_ENGAGEMENT.name,
    platform: platform || "Bugcrowd",
    researcherHandle: handle
  };
  await initEngagementFiles(engagement);
  if (handle) {
    await vscode5.workspace.getConfiguration("bugBountyWorkbench").update("researcherHandle", handle, vscode5.ConfigurationTarget.Workspace);
  }
  refresh();
  vscode5.window.showInformationMessage(
    `Initialized engagement "${engagement.name}". Edit .bugbounty/engagement.json to set real in-scope targets.`
  );
}
async function addScopeTarget(scopeProvider) {
  if (!requireWorkspace()) {
    return;
  }
  const engagement = await ensureEngagement();
  const pattern = await vscode5.window.showInputBox({
    prompt: "Scope pattern (e.g. *.example.com or api.example.com)",
    placeHolder: "*.example.com"
  });
  if (!pattern) {
    return;
  }
  const kindPick = await vscode5.window.showQuickPick(
    [
      { label: "In scope", value: "in" },
      { label: "Out of scope", value: "out" }
    ],
    { placeHolder: "Is this target in scope or out of scope?" }
  );
  if (!kindPick) {
    return;
  }
  const note = await vscode5.window.showInputBox({ prompt: "Optional note", placeHolder: "" });
  const target = { pattern, kind: kindPick.value, note: note || void 0 };
  engagement.scope.push(target);
  await saveEngagement(engagement);
  scopeProvider.refresh();
}
async function checkScopeCommand() {
  if (!requireWorkspace()) {
    return;
  }
  const engagement = await loadEngagement();
  if (!engagement) {
    vscode5.window.showWarningMessage("No engagement found. Run: Bug Bounty: Initialize Engagement.");
    return;
  }
  const input = await vscode5.window.showInputBox({
    prompt: "URL or hostname to check against scope",
    placeHolder: "https://api.example.com/v1/users"
  });
  if (!input) {
    return;
  }
  const result = checkScope(engagement, input);
  if (result.inScope) {
    vscode5.window.showInformationMessage(`IN SCOPE - ${result.reason}`);
  } else {
    vscode5.window.showWarningMessage(`NOT IN SCOPE - ${result.reason}`);
  }
}
async function newFinding(findingsProvider) {
  if (!requireWorkspace()) {
    return;
  }
  const engagement = await ensureEngagement();
  const title = await vscode5.window.showInputBox({ prompt: "Finding title" });
  if (!title) {
    return;
  }
  const target = await vscode5.window.showInputBox({
    prompt: "Affected target / URL",
    placeHolder: "https://api.example.com/..."
  });
  if (target === void 0) {
    return;
  }
  if (target) {
    const scope = checkScope(engagement, target);
    if (!scope.inScope) {
      const proceed = await vscode5.window.showWarningMessage(
        `Target may be OUT of scope: ${scope.reason}`,
        { modal: true },
        "Create anyway"
      );
      if (proceed !== "Create anyway") {
        return;
      }
    }
  }
  const severityPick = await vscode5.window.showQuickPick(SEVERITIES, { placeHolder: "Self-assessed severity" });
  const vrt = await vscode5.window.showInputBox({
    prompt: "VRT category (free text)",
    placeHolder: "e.g. Broken Access Control > IDOR"
  });
  const meta = {
    title,
    target: target || "",
    severity: severityPick || "P4 - Low",
    vrtCategory: vrt || ""
  };
  const dir = findingsUri();
  if (!dir) {
    return;
  }
  await vscode5.workspace.fs.createDirectory(dir);
  const fileName = `${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}-${slugify(title)}.md`;
  const fileUri = vscode5.Uri.joinPath(dir, fileName);
  await vscode5.workspace.fs.writeFile(fileUri, Buffer.from(buildReport(engagement, meta), "utf8"));
  findingsProvider.refresh();
  const doc = await vscode5.workspace.openTextDocument(fileUri);
  await vscode5.window.showTextDocument(doc);
}
async function copyTrafficHeader() {
  const engagement = await loadEngagement() ?? structuredClone(DEFAULT_ENGAGEMENT);
  const handle = engagement.researcherHandle || vscode5.workspace.getConfiguration("bugBountyWorkbench").get("researcherHandle", "") || "<your-handle>";
  const header = `${engagement.trafficHeaderName}: ${handle}`;
  await vscode5.env.clipboard.writeText(header);
  vscode5.window.showInformationMessage(`Copied to clipboard: ${header}`);
}
async function openReconNotes() {
  if (!requireWorkspace()) {
    return;
  }
  await ensureEngagement();
  const uri = reconUri();
  if (!uri) {
    return;
  }
  const doc = await vscode5.workspace.openTextDocument(uri);
  await vscode5.window.showTextDocument(doc);
}
async function toggleChecklistItem(categoryId, itemId, checklistProvider) {
  if (!requireWorkspace()) {
    return;
  }
  const checklist = await loadChecklist();
  const category = checklist.find((c) => c.id === categoryId);
  const item = category?.items.find((i) => i.id === itemId);
  if (!item) {
    return;
  }
  item.done = !item.done;
  await saveChecklist(checklist);
  checklistProvider.refresh();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activate,
  deactivate
});
//# sourceMappingURL=extension.js.map
