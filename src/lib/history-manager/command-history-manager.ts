import { useEditorStore } from "@/stores/editor-store";
import { Command } from "@/types/editor-types";

export class CommandHistoryManager {
  private undoStack: Command[] = [];
  private redoStack: Command[] = [];

  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  get canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  // Invoker Method
  async executeCommand(command: Command): Promise<void> {
    // 1. Perform the action
    await command.execute();

    // 2. Push the executed command onto the Undo stack
    this.undoStack.push(command);

    // 3. Any new action clears the Redo stack
    this.redoStack = [];

    useEditorStore.setState({
      canUndo: this.canUndo,
      canRedo: this.canRedo,
    });
  }

  async undo(): Promise<void> {
    if (!this.canUndo) {
      return;
    }

    // 1. Pop the last command
    const command = this.undoStack.pop()!;

    // 2. Reverse the action
    await command.undo();

    // 3. Move the command to the Redo stack
    this.redoStack.push(command);

    useEditorStore.setState({
      canUndo: this.canUndo,
      canRedo: this.canRedo,
    });
  }

  async redo(): Promise<void> {
    if (!this.canRedo) {
      return;
    }

    // 1. Pop the command from Redo
    const command = this.redoStack.pop()!;

    // 2. Re-apply the action
    await command.execute();

    // 3. Move the command back to the Undo stack
    this.undoStack.push(command);

    useEditorStore.setState({
      canUndo: this.canUndo,
      canRedo: this.canRedo,
    });
  }
}
