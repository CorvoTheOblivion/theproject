import * as vscode from "vscode";
import { ScopeProvider } from "./scopeView";
import { ChecklistProvider } from "./checklistView";
import { FindingsProvider } from "./findingsView";
import {
  ensureEngagement,
  findingsUri,
  initEngagementFiles,
  loadChecklist,
  loadEngagement,
  reconUri,
  saveChecklist,
  saveEngagement
} from "./storage";
import { checkScope } from "./scopeMatch";
import { buildReport, slugify, FindingMeta } from "./reportTemplate";
import { DEFAULT_ENGAGEMENT, ScopeTarget } from "./types";

const SEVERITIES = ["P1 - Critical", "P2 - High", "P3 - Medium", "P4 - Low"];

export function activate(context: vscode.ExtensionContext): void {
  const scopeProvider = new ScopeProvider();
  const checklistProvider = new ChecklistProvider();
  const findingsProvider = new FindingsProvider();

  context.subscriptions.push(
    vscode.window.registerTreeDataProvider("bbw.scope", scopeProvider),
    vscode.window.registerTreeDataProvider("bbw.checklist", checklistProvider),
    vscode.window.registerTreeDataProvider("bbw.findings", findingsProvider)
  );

  const refreshAll = () => {
    scopeProvider.refresh();
    checklistProvider.refresh();
    findingsProvider.refresh();
  };

  context.subscriptions.push(
    vscode.commands.registerCommand("bbw.initEngagement", () => initEngagement(refreshAll)),
    vscode.commands.registerCommand("bbw.addScopeTarget", () => addScopeTarget(scopeProvider)),
    vscode.commands.registerCommand("bbw.checkScope", () => checkScopeCommand()),
    vscode.commands.registerCommand("bbw.refreshScope", () => scopeProvider.refresh()),
    vscode.commands.registerCommand("bbw.newFinding", () => newFinding(findingsProvider)),
    vscode.commands.registerCommand("bbw.refreshFindings", () => findingsProvider.refresh()),
    vscode.commands.registerCommand("bbw.copyTrafficHeader", () => copyTrafficHeader()),
    vscode.commands.registerCommand("bbw.openReconNotes", () => openReconNotes()),
    vscode.commands.registerCommand("bbw.toggleChecklistItem", (categoryId: string, itemId: string) =>
      toggleChecklistItem(categoryId, itemId, checklistProvider)
    )
  );
}

export function deactivate(): void {
  // no-op
}

function requireWorkspace(): boolean {
  if (!vscode.workspace.workspaceFolders || vscode.workspace.workspaceFolders.length === 0) {
    vscode.window.showErrorMessage("Bug Bounty Workbench needs an open folder/workspace.");
    return false;
  }
  return true;
}

async function initEngagement(refresh: () => void): Promise<void> {
  if (!requireWorkspace()) {
    return;
  }
  const existing = await loadEngagement();
  if (existing) {
    const choice = await vscode.window.showWarningMessage(
      "An engagement already exists in this workspace. Overwrite it?",
      { modal: true },
      "Overwrite"
    );
    if (choice !== "Overwrite") {
      return;
    }
  }

  const name = await vscode.window.showInputBox({
    prompt: "Engagement name",
    value: "eToro Managed Bug Bounty Engagement"
  });
  if (name === undefined) {
    return;
  }
  const platform = await vscode.window.showInputBox({ prompt: "Platform", value: "Bugcrowd" });
  if (platform === undefined) {
    return;
  }
  const handle = await vscode.window.showInputBox({
    prompt: "Your researcher handle (used for traffic identification header)",
    value: vscode.workspace.getConfiguration("bugBountyWorkbench").get<string>("researcherHandle", "")
  });
  if (handle === undefined) {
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
    await vscode.workspace
      .getConfiguration("bugBountyWorkbench")
      .update("researcherHandle", handle, vscode.ConfigurationTarget.Workspace);
  }
  refresh();
  vscode.window.showInformationMessage(
    `Initialized engagement "${engagement.name}". Edit .bugbounty/engagement.json to set real in-scope targets.`
  );
}

async function addScopeTarget(scopeProvider: ScopeProvider): Promise<void> {
  if (!requireWorkspace()) {
    return;
  }
  const engagement = await ensureEngagement();
  const pattern = await vscode.window.showInputBox({
    prompt: "Scope pattern (e.g. *.example.com or api.example.com)",
    placeHolder: "*.example.com"
  });
  if (!pattern) {
    return;
  }
  const kindPick = await vscode.window.showQuickPick(
    [
      { label: "In scope", value: "in" as const },
      { label: "Out of scope", value: "out" as const }
    ],
    { placeHolder: "Is this target in scope or out of scope?" }
  );
  if (!kindPick) {
    return;
  }
  const note = await vscode.window.showInputBox({ prompt: "Optional note", placeHolder: "" });
  const target: ScopeTarget = { pattern, kind: kindPick.value, note: note || undefined };
  engagement.scope.push(target);
  await saveEngagement(engagement);
  scopeProvider.refresh();
}

async function checkScopeCommand(): Promise<void> {
  if (!requireWorkspace()) {
    return;
  }
  const engagement = await loadEngagement();
  if (!engagement) {
    vscode.window.showWarningMessage("No engagement found. Run: Bug Bounty: Initialize Engagement.");
    return;
  }
  const input = await vscode.window.showInputBox({
    prompt: "URL or hostname to check against scope",
    placeHolder: "https://api.example.com/v1/users"
  });
  if (!input) {
    return;
  }
  const result = checkScope(engagement, input);
  if (result.inScope) {
    vscode.window.showInformationMessage(`IN SCOPE - ${result.reason}`);
  } else {
    vscode.window.showWarningMessage(`NOT IN SCOPE - ${result.reason}`);
  }
}

async function newFinding(findingsProvider: FindingsProvider): Promise<void> {
  if (!requireWorkspace()) {
    return;
  }
  const engagement = await ensureEngagement();

  const title = await vscode.window.showInputBox({ prompt: "Finding title" });
  if (!title) {
    return;
  }
  const target = await vscode.window.showInputBox({
    prompt: "Affected target / URL",
    placeHolder: "https://api.example.com/..."
  });
  if (target === undefined) {
    return;
  }
  if (target) {
    const scope = checkScope(engagement, target);
    if (!scope.inScope) {
      const proceed = await vscode.window.showWarningMessage(
        `Target may be OUT of scope: ${scope.reason}`,
        { modal: true },
        "Create anyway"
      );
      if (proceed !== "Create anyway") {
        return;
      }
    }
  }
  const severityPick = await vscode.window.showQuickPick(SEVERITIES, { placeHolder: "Self-assessed severity" });
  const vrt = await vscode.window.showInputBox({
    prompt: "VRT category (free text)",
    placeHolder: "e.g. Broken Access Control > IDOR"
  });

  const meta: FindingMeta = {
    title,
    target: target || "",
    severity: severityPick || "P4 - Low",
    vrtCategory: vrt || ""
  };
  const dir = findingsUri();
  if (!dir) {
    return;
  }
  await vscode.workspace.fs.createDirectory(dir);
  const fileName = `${new Date().toISOString().slice(0, 10)}-${slugify(title)}.md`;
  const fileUri = vscode.Uri.joinPath(dir, fileName);
  await vscode.workspace.fs.writeFile(fileUri, Buffer.from(buildReport(engagement, meta), "utf8"));
  findingsProvider.refresh();
  const doc = await vscode.workspace.openTextDocument(fileUri);
  await vscode.window.showTextDocument(doc);
}

async function copyTrafficHeader(): Promise<void> {
  const engagement = (await loadEngagement()) ?? structuredClone(DEFAULT_ENGAGEMENT);
  const handle =
    engagement.researcherHandle ||
    vscode.workspace.getConfiguration("bugBountyWorkbench").get<string>("researcherHandle", "") ||
    "<your-handle>";
  const header = `${engagement.trafficHeaderName}: ${handle}`;
  await vscode.env.clipboard.writeText(header);
  vscode.window.showInformationMessage(`Copied to clipboard: ${header}`);
}

async function openReconNotes(): Promise<void> {
  if (!requireWorkspace()) {
    return;
  }
  await ensureEngagement();
  const uri = reconUri();
  if (!uri) {
    return;
  }
  const doc = await vscode.workspace.openTextDocument(uri);
  await vscode.window.showTextDocument(doc);
}

async function toggleChecklistItem(
  categoryId: string,
  itemId: string,
  checklistProvider: ChecklistProvider
): Promise<void> {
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
