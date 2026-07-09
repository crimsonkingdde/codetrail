import type { Trajectory, ParsedStep, Message, AssistantContent } from "@/types/trajectory"

export function parseTrajectory(json: Trajectory): {
  steps: ParsedStep[]
  instance: Trajectory["instance"]
  metadata: Trajectory["metadata"]
  instruction: string
} {
  const steps: ParsedStep[] = []
  let stepIndex = 0

  for (let mi = 0; mi < json.trajectory.length; mi++) {
    const msg: Message = json.trajectory[mi]

    if (msg.role === "assistant") {
      const content = msg.content

      if (typeof content === "string") {
        const thoughtBlocks = extractThoughtBlocks(content)
        for (const block of thoughtBlocks) {
          steps.push({
            index: stepIndex++,
            messageIndex: mi,
            type: "thought",
            content: block,
          })
        }
        const textWithoutThought = content.replace(
          /<thinking>[\s\S]*?<\/thinking>/g,
          ""
        ).trim()
        if (textWithoutThought) {
          steps.push({
            index: stepIndex++,
            messageIndex: mi,
            type: "text",
            content: textWithoutThought,
          })
        }
      } else if (Array.isArray(content)) {
        for (const block of content as AssistantContent[]) {
          if (block.type === "text" && block.text) {
            steps.push({
              index: stepIndex++,
              messageIndex: mi,
              type: "text",
              content: block.text,
            })
          } else if (block.type === "tool_use" && block.name) {
            steps.push({
              index: stepIndex++,
              messageIndex: mi,
              type: "tool_call",
              content: block.name,
              toolName: block.name,
              toolInput: block.input,
              toolId: block.id,
            })
          }
        }
      }
    }
  }

  return {
    steps,
    instance: json.instance,
    metadata: json.metadata,
    instruction: json.instruction,
  }
}

function extractThoughtBlocks(content: string): string[] {
  const blocks: string[] = []
  const regex = /<thinking>([\s\S]*?)<\/thinking>/g
  let match: RegExpExecArray | null
  while ((match = regex.exec(content)) !== null) {
    blocks.push(match[1].trim())
  }
  return blocks
}

export function getToolDisplayName(name: string): string {
  const map: Record<string, string> = {
    execute_command: "Shell",
    run_command: "Shell",
    read_file: "Read",
    write_file: "Write",
    edit_file: "Edit",
    search_files: "Search",
    list_files: "List",
    attempt_completion: "Complete",
    str_replace_editor: "Edit",
    grep: "Search",
    glob: "Find",
  }
  return map[name] || name.replace(/_/g, " ")
}

export function computeStats(steps: ParsedStep[]): {
  totalSteps: number
  toolCalls: number
  thoughts: number
  selfCorrections: number
  filesModified: string[]
  estimatedTokens: number
} {
  const toolCalls = steps.filter((s) => s.type === "tool_call").length
  const thoughts = steps.filter((s) => s.type === "thought").length
  const filesSet = new Set<string>()

  for (const step of steps) {
    if (step.type === "tool_call" && step.toolInput) {
      const path =
        (step.toolInput.filePath as string) ||
        (step.toolInput.path as string) ||
        (step.toolInput.file as string)
      if (path) filesSet.add(path)
    }
  }

  const errors = steps.filter(
    (s) => s.isError || (s.content && s.content.toLowerCase().includes("error"))
  ).length

  return {
    totalSteps: steps.length,
    toolCalls,
    thoughts,
    selfCorrections: errors,
    filesModified: Array.from(filesSet),
    estimatedTokens: steps.reduce((sum, s) => sum + Math.ceil(s.content.length / 4), 0),
  }
}
