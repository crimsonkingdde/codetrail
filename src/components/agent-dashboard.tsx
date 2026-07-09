"use client"

import { usePlaybackStore } from "@/hooks/use-playback"

export function AgentDashboard() {
  const stats = usePlaybackStore((s) => s.stats)
  const metadata = usePlaybackStore((s) => s.metadata)
  const instance = usePlaybackStore((s) => s.instance)

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-400 dark:text-zinc-500">
        <p className="text-sm">Upload trajectory.json to see stats</p>
      </div>
    )
  }

  const statItems = [
    { label: "Total Steps", value: stats.totalSteps, color: "text-blue-600 dark:text-blue-400" },
    { label: "Tool Calls", value: stats.toolCalls, color: "text-amber-600 dark:text-amber-400" },
    { label: "Thoughts", value: stats.thoughts, color: "text-purple-600 dark:text-purple-400" },
    { label: "Self-Corrections", value: stats.selfCorrections, color: "text-red-600 dark:text-red-400" },
  ]

  return (
    <div className="flex flex-col h-full overflow-y-auto p-4 space-y-4">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {statItems.map((item) => (
          <div
            key={item.label}
            className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3"
          >
            <p className="text-xs text-zinc-400 dark:text-zinc-500">{item.label}</p>
            <p className={`text-2xl font-bold mt-1 ${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Agent Info */}
      {metadata && (
        <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3">
          <h3 className="text-xs font-semibold text-zinc-400 uppercase mb-2">Agent Configuration</h3>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-500">Model</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-300">{metadata.model}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Agent</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-300">{metadata.agent}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Thinking Mode</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-300">{metadata.thinking_mode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Max Iterations</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-300">{metadata.max_iterations}</span>
            </div>
          </div>
        </div>
      )}

      {/* Task Info */}
      {instance && (
        <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3">
          <h3 className="text-xs font-semibold text-zinc-400 uppercase mb-2">Task Info</h3>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-500">ID</span>
              <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300 truncate max-w-[180px]">{instance.instance_id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Category</span>
              <span className="text-xs px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300">{instance.task_category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Language</span>
              <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">{instance.language}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Repo</span>
              <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300 truncate max-w-[160px]">{instance.repo}</span>
            </div>
          </div>
        </div>
      )}

      {/* Files Modified */}
      {stats.filesModified.length > 0 && (
        <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3">
          <h3 className="text-xs font-semibold text-zinc-400 uppercase mb-2">
            Files Modified ({stats.filesModified.length})
          </h3>
          <div className="space-y-1">
            {stats.filesModified.map((f, i) => (
              <div key={i} className="text-xs font-mono text-zinc-600 dark:text-zinc-400 truncate py-0.5">
                {f}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Estimated Tokens */}
      <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3">
        <div className="flex justify-between items-center">
          <span className="text-xs text-zinc-400">Est. Tokens</span>
          <span className="text-sm font-bold text-zinc-700 dark:text-zinc-300">{stats.estimatedTokens.toLocaleString()}</span>
        </div>
      </div>
    </div>
  )
}
