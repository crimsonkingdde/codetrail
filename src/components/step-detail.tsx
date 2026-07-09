"use client"

import { usePlaybackStore } from "@/hooks/use-playback"
import { getToolDisplayName } from "@/lib/parser"

export function StepDetail() {
  const steps = usePlaybackStore((s) => s.steps)
  const currentStep = usePlaybackStore((s) => s.currentStep)

  if (steps.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-400 dark:text-zinc-500">
        <div className="text-center">
          <svg className="w-16 h-16 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-sm">Upload a trajectory.json to begin</p>
        </div>
      </div>
    )
  }

  const step = steps[currentStep]
  if (!step) return null

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900">
        <span className="text-xs font-mono bg-zinc-200 dark:bg-zinc-700 px-2 py-1 rounded">
          Step {currentStep + 1}/{steps.length}
        </span>
        <span className="text-xs font-medium text-zinc-500 uppercase">{step.type}</span>
        {step.toolName && (
          <span className="text-xs px-2 py-1 rounded bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300">
            {getToolDisplayName(step.toolName)}
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {step.toolInput && Object.keys(step.toolInput).length > 0 && (
          <div className="mb-4">
            <h3 className="text-xs font-semibold text-zinc-400 uppercase mb-2">Parameters</h3>
            <pre className="text-sm bg-zinc-100 dark:bg-zinc-800 rounded-lg p-3 overflow-x-auto font-mono text-zinc-700 dark:text-zinc-300">
              {JSON.stringify(step.toolInput, null, 2)}
            </pre>
          </div>
        )}

        <div>
          <h3 className="text-xs font-semibold text-zinc-400 uppercase mb-2">
            {step.type === "thought" ? "Reasoning" : "Content"}
          </h3>
          <div className="text-sm leading-relaxed text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap">
            {step.content}
          </div>
        </div>

        {step.toolId && (
          <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800">
            <span className="text-xs text-zinc-400">Tool ID: </span>
            <code className="text-xs text-zinc-500 font-mono">{step.toolId}</code>
          </div>
        )}
      </div>
    </div>
  )
}
