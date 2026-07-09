import type { ParsedStep } from "@/types/trajectory"
import dagre from "dagre"

export interface GraphNode {
  id: string
  type: "thought" | "toolCall" | "file" | "text" | "start" | "end"
  label: string
  detail: string
  stepIndex?: number
  toolName?: string
  filePath?: string
}

export interface GraphEdge {
  id: string
  source: string
  target: string
  label: string
  type: "flow" | "file_access" | "reasoning"
  animated?: boolean
}

export interface GraphData {
  nodes: GraphNode[]
  edges: GraphEdge[]
}

export function buildGraph(steps: ParsedStep[], currentStep: number): GraphData {
  const nodes: GraphNode[] = []
  const edges: GraphEdge[] = []
  const fileNodes = new Map<string, string>()

  nodes.push({
    id: "start",
    type: "start",
    label: "Task Start",
    detail: "Begin",
  })

  let prevNodeId = "start"

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i]
    const nodeId = `step-${i}`
    const isCurrent = i === currentStep

    if (step.type === "thought") {
      nodes.push({
        id: nodeId,
        type: "thought",
        label: `Thought #${i + 1}`,
        detail: step.content.slice(0, 120) + (step.content.length > 120 ? "..." : ""),
        stepIndex: i,
      })
      edges.push({
        id: `e-${prevNodeId}-${nodeId}`,
        source: prevNodeId,
        target: nodeId,
        label: "reasons",
        type: "reasoning",
      })
    } else if (step.type === "tool_call") {
      nodes.push({
        id: nodeId,
        type: "toolCall",
        label: step.toolName || "Tool",
        detail: formatToolInput(step.toolInput),
        stepIndex: i,
        toolName: step.toolName,
      })
      edges.push({
        id: `e-${prevNodeId}-${nodeId}`,
        source: prevNodeId,
        target: nodeId,
        label: "calls",
        type: "flow",
        animated: isCurrent,
      })

      const filePath = extractFilePath(step)
      if (filePath) {
        if (!fileNodes.has(filePath)) {
          const fileId = `file-${fileNodes.size}`
          fileNodes.set(filePath, fileId)
          nodes.push({
            id: fileId,
            type: "file",
            label: filePath.split("/").pop() || filePath,
            detail: filePath,
            filePath,
          })
        }
        edges.push({
          id: `e-${nodeId}-${fileNodes.get(filePath)}`,
          source: nodeId,
          target: fileNodes.get(filePath)!,
          label: "modifies",
          type: "file_access",
          animated: isCurrent,
        })
      }
    } else if (step.type === "text") {
      nodes.push({
        id: nodeId,
        type: "text",
        label: "Response",
        detail: step.content.slice(0, 120) + (step.content.length > 120 ? "..." : ""),
        stepIndex: i,
      })
      edges.push({
        id: `e-${prevNodeId}-${nodeId}`,
        source: prevNodeId,
        target: nodeId,
        label: "responds",
        type: "flow",
      })
    }

    prevNodeId = nodeId
  }

  if (steps.length > 0) {
    nodes.push({
      id: "end",
      type: "end",
      label: "Task Complete",
      detail: "Done",
    })
    edges.push({
      id: `e-${prevNodeId}-end`,
      source: prevNodeId,
      target: "end",
      label: "finishes",
      type: "flow",
    })
  }

  return layoutGraph(nodes, edges)
}

function extractFilePath(step: ParsedStep): string | null {
  if (!step.toolInput) return null
  return (
    (step.toolInput.filePath as string) ||
    (step.toolInput.path as string) ||
    (step.toolInput.file as string) ||
    (step.toolInput.pattern as string) ||
    null
  )
}

function formatToolInput(input?: Record<string, unknown>): string {
  if (!input) return ""
  const entries = Object.entries(input).filter(([, v]) => v !== undefined && v !== "")
  if (entries.length === 0) return ""
  const [, val] = entries[0]
  return typeof val === "string" ? val.slice(0, 80) : JSON.stringify(val).slice(0, 80)
}

function layoutGraph(nodes: GraphNode[], edges: GraphEdge[]): GraphData {
  const g = new dagre.graphlib.Graph()
  g.setDefaultEdgeLabel(() => ({}))
  g.setGraph({ rankdir: "TB", ranksep: 80, nodesep: 60, marginx: 40, marginy: 40 })

  const nodeWidth = 200
  const nodeHeight = 80

  nodes.forEach((n) => {
    g.setNode(n.id, { width: nodeWidth, height: nodeHeight })
  })

  edges.forEach((e) => {
    g.setEdge(e.source, e.target)
  })

  dagre.layout(g)

  const layoutedNodes = nodes.map((n) => {
    const pos = g.node(n.id)
    return { ...n, x: pos.x - nodeWidth / 2, y: pos.y - nodeHeight / 2 }
  })

  return { nodes: layoutedNodes, edges }
}

export function getNodeStyle(type: GraphNode["type"]): {
  bg: string
  border: string
  icon: string
} {
  switch (type) {
    case "thought":
      return { bg: "bg-purple-50 dark:bg-purple-950", border: "border-purple-300 dark:border-purple-700", icon: "💭" }
    case "toolCall":
      return { bg: "bg-amber-50 dark:bg-amber-950", border: "border-amber-300 dark:border-amber-700", icon: "🔧" }
    case "file":
      return { bg: "bg-emerald-50 dark:bg-emerald-950", border: "border-emerald-300 dark:border-emerald-700", icon: "📄" }
    case "text":
      return { bg: "bg-blue-50 dark:bg-blue-950", border: "border-blue-300 dark:border-blue-700", icon: "💬" }
    case "start":
      return { bg: "bg-green-50 dark:bg-green-950", border: "border-green-300 dark:border-green-700", icon: "▶" }
    case "end":
      return { bg: "bg-red-50 dark:bg-red-950", border: "border-red-300 dark:border-red-700", icon: "✓" }
  }
}
