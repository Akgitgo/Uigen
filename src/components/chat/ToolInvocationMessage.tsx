import { Loader2 } from "lucide-react";
import type { ToolInvocation } from "ai";

interface ToolInvocationMessageProps {
  tool: ToolInvocation;
}

function getLabel(tool: ToolInvocation): string {
  const args = "args" in tool ? tool.args : undefined;
  const path = args?.path ?? "";
  const command = args?.command;

  if (tool.toolName === "str_replace_editor") {
    switch (command) {
      case "create":
        return `Creating ${path}`;
      case "str_replace":
      case "insert":
        return `Editing ${path}`;
      case "view":
        return `Reading ${path}`;
      case "undo_edit":
        return `Undoing edit to ${path}`;
    }
  }

  if (tool.toolName === "file_manager") {
    switch (command) {
      case "rename":
        return `Renaming ${path} → ${args?.new_path ?? ""}`;
      case "delete":
        return `Deleting ${path}`;
    }
  }

  return tool.toolName;
}

export function ToolInvocationMessage({ tool }: ToolInvocationMessageProps) {
  const isComplete = tool.state === "result" && "result" in tool;
  const label = getLabel(tool);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs border border-neutral-200">
      {isComplete ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
