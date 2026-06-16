import * as vscode from "vscode";
import * as path from "path";
import { listFindings } from "./storage";

export class FindingItem extends vscode.TreeItem {
  constructor(public readonly uri: vscode.Uri) {
    super(path.basename(uri.fsPath), vscode.TreeItemCollapsibleState.None);
    this.resourceUri = uri;
    this.iconPath = new vscode.ThemeIcon("bug");
    this.contextValue = "finding";
    this.command = {
      command: "vscode.open",
      title: "Open Finding",
      arguments: [uri]
    };
  }
}

export class FindingsProvider implements vscode.TreeDataProvider<FindingItem> {
  private readonly _onDidChange = new vscode.EventEmitter<FindingItem | undefined | void>();
  readonly onDidChangeTreeData = this._onDidChange.event;

  refresh(): void {
    this._onDidChange.fire();
  }

  getTreeItem(element: FindingItem): vscode.TreeItem {
    return element;
  }

  async getChildren(): Promise<FindingItem[]> {
    const findings = await listFindings();
    if (findings.length === 0) {
      const empty = new FindingItem(vscode.Uri.parse("untitled:No findings yet"));
      empty.label = "No findings yet - run: New Finding Report";
      empty.command = undefined;
      empty.iconPath = new vscode.ThemeIcon("info");
      empty.contextValue = "empty";
      return [empty];
    }
    return findings.map((u) => new FindingItem(u));
  }
}
