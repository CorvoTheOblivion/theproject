import * as vscode from "vscode";
import { Engagement, ChecklistCategory, DEFAULT_ENGAGEMENT } from "./types";
import { DEFAULT_CHECKLIST } from "./checklistData";

const ROOT_DIR = ".bugbounty";
const ENGAGEMENT_FILE = "engagement.json";
const CHECKLIST_FILE = "checklist.json";
const FINDINGS_DIR = "findings";
const RECON_FILE = "recon.md";

export function getWorkspaceFolder(): vscode.WorkspaceFolder | undefined {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders || folders.length === 0) {
    return undefined;
  }
  return folders[0];
}

export function rootUri(): vscode.Uri | undefined {
  const folder = getWorkspaceFolder();
  if (!folder) {
    return undefined;
  }
  return vscode.Uri.joinPath(folder.uri, ROOT_DIR);
}

export function findingsUri(): vscode.Uri | undefined {
  const root = rootUri();
  return root ? vscode.Uri.joinPath(root, FINDINGS_DIR) : undefined;
}

export function reconUri(): vscode.Uri | undefined {
  const root = rootUri();
  return root ? vscode.Uri.joinPath(root, RECON_FILE) : undefined;
}

async function exists(uri: vscode.Uri): Promise<boolean> {
  try {
    await vscode.workspace.fs.stat(uri);
    return true;
  } catch {
    return false;
  }
}

async function ensureDir(uri: vscode.Uri): Promise<void> {
  await vscode.workspace.fs.createDirectory(uri);
}

async function readJson<T>(uri: vscode.Uri): Promise<T | undefined> {
  if (!(await exists(uri))) {
    return undefined;
  }
  const bytes = await vscode.workspace.fs.readFile(uri);
  return JSON.parse(Buffer.from(bytes).toString("utf8")) as T;
}

async function writeJson(uri: vscode.Uri, value: unknown): Promise<void> {
  const text = JSON.stringify(value, null, 2);
  await vscode.workspace.fs.writeFile(uri, Buffer.from(text, "utf8"));
}

export async function loadEngagement(): Promise<Engagement | undefined> {
  const root = rootUri();
  if (!root) {
    return undefined;
  }
  const uri = vscode.Uri.joinPath(root, ENGAGEMENT_FILE);
  return (await readJson<Engagement>(uri)) ?? undefined;
}

export async function saveEngagement(engagement: Engagement): Promise<void> {
  const root = rootUri();
  if (!root) {
    throw new Error("No workspace folder open.");
  }
  await ensureDir(root);
  await writeJson(vscode.Uri.joinPath(root, ENGAGEMENT_FILE), engagement);
}

export async function loadChecklist(): Promise<ChecklistCategory[]> {
  const root = rootUri();
  if (!root) {
    return structuredClone(DEFAULT_CHECKLIST);
  }
  const uri = vscode.Uri.joinPath(root, CHECKLIST_FILE);
  const existing = await readJson<ChecklistCategory[]>(uri);
  return existing ?? structuredClone(DEFAULT_CHECKLIST);
}

export async function saveChecklist(checklist: ChecklistCategory[]): Promise<void> {
  const root = rootUri();
  if (!root) {
    throw new Error("No workspace folder open.");
  }
  await ensureDir(root);
  await writeJson(vscode.Uri.joinPath(root, CHECKLIST_FILE), checklist);
}

export async function initEngagementFiles(engagement: Engagement): Promise<void> {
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
  if (recon && !(await exists(recon))) {
    const header = `# Recon Notes - ${engagement.name}\n\n` +
      `> Organize your authorized recon here. Keep evidence, scope, and observations tidy.\n\n` +
      `## Assets\n\n## Endpoints of interest\n\n## Auth / Roles\n\n## Observations\n`;
    await vscode.workspace.fs.writeFile(recon, Buffer.from(header, "utf8"));
  }
}

export async function listFindings(): Promise<vscode.Uri[]> {
  const dir = findingsUri();
  if (!dir || !(await exists(dir))) {
    return [];
  }
  const entries = await vscode.workspace.fs.readDirectory(dir);
  return entries
    .filter(([name, type]) => type === vscode.FileType.File && name.endsWith(".md"))
    .map(([name]) => vscode.Uri.joinPath(dir, name));
}

export async function ensureEngagement(): Promise<Engagement> {
  const existing = await loadEngagement();
  if (existing) {
    return existing;
  }
  const engagement = structuredClone(DEFAULT_ENGAGEMENT);
  await initEngagementFiles(engagement);
  return engagement;
}
