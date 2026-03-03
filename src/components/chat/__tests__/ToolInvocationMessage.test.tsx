import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationMessage } from "../ToolInvocationMessage";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

function resultTool(overrides: Partial<ToolInvocation> & { args?: Record<string, unknown> }): ToolInvocation {
  return {
    toolCallId: "test-id",
    toolName: "str_replace_editor",
    args: {},
    state: "result",
    result: "Success",
    ...overrides,
  } as ToolInvocation;
}

function callTool(overrides: Partial<ToolInvocation> & { args?: Record<string, unknown> }): ToolInvocation {
  return {
    toolCallId: "test-id",
    toolName: "str_replace_editor",
    args: {},
    state: "call",
    ...overrides,
  } as ToolInvocation;
}

test("shows 'Creating' for str_replace_editor create command", () => {
  render(
    <ToolInvocationMessage
      tool={resultTool({ args: { command: "create", path: "/App.jsx" } })}
    />
  );
  expect(screen.getByText("Creating /App.jsx")).toBeDefined();
});

test("shows 'Editing' for str_replace_editor str_replace command", () => {
  render(
    <ToolInvocationMessage
      tool={resultTool({ args: { command: "str_replace", path: "/App.jsx" } })}
    />
  );
  expect(screen.getByText("Editing /App.jsx")).toBeDefined();
});

test("shows 'Editing' for str_replace_editor insert command", () => {
  render(
    <ToolInvocationMessage
      tool={resultTool({ args: { command: "insert", path: "/utils.ts" } })}
    />
  );
  expect(screen.getByText("Editing /utils.ts")).toBeDefined();
});

test("shows 'Reading' for str_replace_editor view command", () => {
  render(
    <ToolInvocationMessage
      tool={resultTool({ args: { command: "view", path: "/App.jsx" } })}
    />
  );
  expect(screen.getByText("Reading /App.jsx")).toBeDefined();
});

test("shows 'Undoing edit to' for str_replace_editor undo_edit command", () => {
  render(
    <ToolInvocationMessage
      tool={resultTool({ args: { command: "undo_edit", path: "/App.jsx" } })}
    />
  );
  expect(screen.getByText("Undoing edit to /App.jsx")).toBeDefined();
});

test("shows 'Renaming' with both paths for file_manager rename", () => {
  render(
    <ToolInvocationMessage
      tool={resultTool({
        toolName: "file_manager",
        args: { command: "rename", path: "/old.jsx", new_path: "/new.jsx" },
      })}
    />
  );
  expect(screen.getByText("Renaming /old.jsx → /new.jsx")).toBeDefined();
});

test("shows 'Deleting' for file_manager delete", () => {
  render(
    <ToolInvocationMessage
      tool={resultTool({
        toolName: "file_manager",
        args: { command: "delete", path: "/temp.jsx" },
      })}
    />
  );
  expect(screen.getByText("Deleting /temp.jsx")).toBeDefined();
});

test("shows spinner when tool is in progress", () => {
  const { container } = render(
    <ToolInvocationMessage
      tool={callTool({ args: { command: "create", path: "/App.jsx" } })}
    />
  );
  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("shows green dot when tool is complete", () => {
  const { container } = render(
    <ToolInvocationMessage
      tool={resultTool({ args: { command: "create", path: "/App.jsx" } })}
    />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
});

test("falls back to tool name for unknown tools", () => {
  render(
    <ToolInvocationMessage
      tool={resultTool({ toolName: "unknown_tool", args: {} })}
    />
  );
  expect(screen.getByText("unknown_tool")).toBeDefined();
});
