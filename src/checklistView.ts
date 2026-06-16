import * as vscode from "vscode";
import { loadChecklist } from "./storage";
import { ChecklistCategory, ChecklistItem } from "./types";

export class ChecklistNode extends vscode.TreeItem {
  constructor(
    public readonly category: ChecklistCategory,
    public readonly item?: ChecklistItem
  ) {
    super(
      item ? item.label : `${category.label}`,
      item ? vscode.TreeItemCollapsibleState.None : vscode.TreeItemCollapsibleState.Collapsed
    );
    if (item) {
      this.iconPath = new vscode.ThemeIcon(item.done ? "check" : "circle-large-outline");
      this.contextValue = "checklistItem";
      this.command = {
        command: "bbw.toggleChecklistItem",
        title: "Toggle",
        arguments: [category.id, item.id]
      };
    } else {
      const done = category.items.filter((i) => i.done).length;
      this.description = `${done}/${category.items.length}`;
      this.iconPath = new vscode.ThemeIcon("checklist");
      this.contextValue = "checklistCategory";
    }
  }
}

export class ChecklistProvider implements vscode.TreeDataProvider<ChecklistNode> {
  private readonly _onDidChange = new vscode.EventEmitter<ChecklistNode | undefined | void>();
  readonly onDidChangeTreeData = this._onDidChange.event;

  refresh(): void {
    this._onDidChange.fire();
  }

  getTreeItem(element: ChecklistNode): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: ChecklistNode): Promise<ChecklistNode[]> {
    const checklist = await loadChecklist();
    if (!element) {
      return checklist.map((c) => new ChecklistNode(c));
    }
    return element.category.items.map((i) => new ChecklistNode(element.category, i));
  }
}
