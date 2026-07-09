"use client"

import { memo } from "react"
import { Handle, Position, type NodeProps } from "@xyflow/react"
import type { GraphNode } from "@/lib/graph-builder"
import { getNodeStyle } from "@/lib/graph-builder"

type CustomNodeData = GraphNode & {
  isCurrent?: boolean
}

const ICON_MAP: Record<string, string> = {
  read_file: "📖",
  write_file: "✏️",
  edit_file: "✂️",
  execute_command: "⚡",
  bash: "⚡",
  run_command: "⚡",
  search_files: "🔍",
  glob: "🔍",
  grep: "🔍",
  list_files: "📂",
}

export const AgentNode = memo(function AgentNode({ data, selected }: NodeProps) {
  const d = data as unknown as CustomNodeData
  const style = getNodeStyle(d.type)
  const toolIcon = d.toolName ? ICON_MAP[d.toolName] || "🔧" : null

  return (
    <div
      className={`relative rounded-xl border-2 ${style.border} ${style.bg} px-3 py-2 shadow-sm min-w-[180px] max-w-[240px]
        ${selected ? "ring-2 ring-blue-400 ring-offset-1" : ""}
        ${d.isCurrent ? "animate-pulse shadow-md" : ""}
        transition-all duration-200 hover:shadow-md`}
    >
      <Handle type="target" position={Position.Top} className="!bg-zinc-300 dark:!bg-zinc-600" />
      <Handle type="source" position={Position.Bottom} className="!bg-zinc-300 dark:!bg-zinc-600" />

      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-sm shrink-0">{toolIcon || style.icon}</span>
        <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 truncate leading-tight">
          {d.label}
        </span>
        {d.stepIndex !== undefined && (
          <span className="text-[9px] text-zinc-400 ml-auto shrink-0">#{d.stepIndex + 1}</span>
        )}
      </div>

      <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-relaxed line-clamp-3 break-all">
        {d.detail}
      </p>

      {d.filePath && (
        <div className="mt-1.5 flex items-center gap-1 text-[9px] font-mono text-emerald-600 dark:text-emerald-400">
          <span>📁</span>
          <span className="truncate">{d.filePath.split("/").pop()}</span>
        </div>
      )}
    </div>
  )
})
