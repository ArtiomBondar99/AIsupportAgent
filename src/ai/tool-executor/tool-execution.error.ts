export type ToolExecutionErrorCode = 'INVALID_ARGUMENTS' | 'UNKNOWN_TOOL';

// Thrown when the model calls a tool with bad arguments or a tool that doesn't exist.
// `code` lets callers tell these apart from errors inside the tool itself (e.g. "Order not found").
export class ToolExecutionError extends Error {
  constructor(
    readonly code: ToolExecutionErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'ToolExecutionError';
  }
}
