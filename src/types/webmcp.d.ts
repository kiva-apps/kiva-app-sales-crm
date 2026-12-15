/*
 * Minimal typings for the browser-native WebMCP imperative API
 * (`document.modelContext`), following Chrome's documented shape:
 * https://developer.chrome.com/docs/ai/webmcp/imperative-api
 *
 * The API is experimental and only present in supporting browsers, so
 * `modelContext` is optional and every caller must feature-detect it.
 */

export interface WebMcpToolAnnotations {
  readOnlyHint?: boolean;
  untrustedContentHint?: boolean;
  consequentialHint?: boolean;
}

export interface WebMcpToolExecuteOptions {
  signal: AbortSignal;
}

export interface WebMcpToolDescriptor<TInput = Record<string, unknown>> {
  name: string;
  title?: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: WebMcpToolAnnotations;
  execute: (input: TInput, options: WebMcpToolExecuteOptions) => Promise<unknown>;
}

export interface WebMcpRegisterToolOptions {
  signal?: AbortSignal;
  exposedTo?: Array<string>;
}

export interface WebMcpModelContext {
  registerTool: <TInput>(
    tool: WebMcpToolDescriptor<TInput>,
    options?: WebMcpRegisterToolOptions
  ) => Promise<void>;
  waitForToolsUntil?: (promise: Promise<unknown>) => void;
}

declare global {
  interface Document {
    readonly modelContext?: WebMcpModelContext;
  }
}
