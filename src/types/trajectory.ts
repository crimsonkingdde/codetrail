export interface Instance {
  instance_id: string
  repo: string
  base_commit: string
  language: string
  task_category: "bug_fix" | "feature"
  problem_statement: string
  FAIL_TO_PASS: string[]
  PASS_TO_PASS: string[]
  patch: string
  test_patch: string
  created_at: string
  environment_setup_commit?: string
  git_context: GitContext
}

export interface GitContext {
  initial_state: Record<string, string>
  final_diff: string
}

export interface ToolUse {
  id: string
  name: string
  input: Record<string, unknown>
}

export interface ToolResult {
  tool_use_id: string
  content: string | ToolResultContent[]
}

export type ToolResultContent =
  | { type: "text"; text: string }
  | { type: "image"; source: { data: string; media_type: string; type: "base64" } }

export interface AssistantContent {
  type: "text" | "tool_use"
  text?: string
  id?: string
  name?: string
  input?: Record<string, unknown>
}

export interface Message {
  role: "user" | "assistant"
  content: string | AssistantContent[]
}

export interface AgentMetadata {
  agent: string
  model: string
  thinking_mode: string
  max_iterations: number
}

export interface Trajectory {
  instance_id: string
  instruction: string
  instance: Instance
  metadata: AgentMetadata
  trajectory: Message[]
}

export interface ParsedStep {
  index: number
  messageIndex: number
  type: "thought" | "tool_call" | "tool_result" | "text"
  content: string
  toolName?: string
  toolInput?: Record<string, unknown>
  toolId?: string
  isError?: boolean
}

export interface TrajectoryStats {
  totalSteps: number
  toolCalls: number
  thoughts: number
  selfCorrections: number
  filesModified: string[]
  estimatedTokens: number
}
