import * as vscode from "vscode";
import { loadEngagement } from "./storage";
import { ScopeTarget } from "./types";

export class ScopeItem extends vscode.TreeItem {
  constructor(public readonly group: string, public readonly target?: ScopeTarget) {
    super(
      target ? target.pattern : group,
      target ? vscode.TreeItemCollapsibleState.None : vscode.TreeItemCollapsibleState.Expanded
    );
    if (target) {
      this.description = target.note;
      this.tooltip = `${target.kind === "in" ? "In scope" : "Out of scope"}: ${target.pattern}` +
        (target.note ? `\n${target.note}` : "");
      this.iconPath = new vscode.ThemeIcon(
        target.kind === "in" ? "pass-filled" : "circle-slash",
        new vscode.ThemeColor(target.kind === "in" ? "testing.iconPassed" : "testing.iconFailed")
      );
      this.contextValue = "scopeTarget";
    } else {
      this.iconPath = new vscode.ThemeIcon("list-tree");
      this.contextValue = "scopeGroup";
    }
  }
}

export class ScopeProvider implements vscode.TreeDataProvider<ScopeItem> {
  private readonly _onDidChange = new vscode.EventEmitter<ScopeItem | undefined | void>();
  readonly onDidChangeTreeData = this._onDidChange.event;

  refresh(): void {
    this._onDidChange.fire();
  }

  getTreeItem(element: ScopeItem): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: ScopeItem): Promise<ScopeItem[]> {
    const engagement = await loadEngagement();
    if (!engagement) {
      const hint = new ScopeItem("Run: Bug Bounty: Initialize Engagement");
      hint.iconPath = new vscode.ThemeIcon("rocket");
      hint.collapsibleState = vscode.TreeItemCollapsibleState.None;
      return [hint];
    }
    if (!element) {
      return [new ScopeItem("In scope"), new ScopeItem("Out of scope")];
    }
    const kind = element.group === "In scope" ? "in" : "out";
    return engagement.scope
      .filter((t) => t.kind === kind)
      .map((t) => new ScopeItem(element.group, t));
  }
}
