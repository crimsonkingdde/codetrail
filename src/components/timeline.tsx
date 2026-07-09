"use client"

import { usePlaybackStore } from "@/hooks/use-playback"
import { getToolDisplayName } from "@/lib/parser"
import { useEffect, useRef } from "react"
import type { ParsedStep } from "@/types/trajectory"

const typeConfig: Record<ParsedStep["type"], { icon: string; bg: string; label: string }> = {
  thought: { icon: "💭", bg: "bg-purple-50 dark:bg-purple-950 border-purple-200 dark:border-purple-800", label: "Thought" },
  tool_call: { icon: "🔧", bg: "bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800", label: "Tool Call" },
  tool_result: { icon: "📋", bg: "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700", label: "Result" },
  text: { icon: "💬", bg: "bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800", label: "Response" },
}

export function Timeline() {
  const steps = usePlaybackStore((s) => s.steps)
  const currentStep = usePlaybackStore((s) => s.currentStep)
  const setCurrentStep = usePlaybackStore((s) => s.setCurrentStep)
  const scrollRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
  }, [currentStep])

  if (steps.length === 0) return null

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-sm font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
        Agent Timeline ({steps.length} steps)
      </h2>
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {steps.map((step, i) => {
          const isCurrent = i === currentStep
          const isPast = i < currentStep
          const config = typeConfig[step.type]

          return (
            <div
              key={i}
              ref={isCurrent ? activeRef : undefined}
              onClick={() => setCurrentStep(i)}
              className={`relative p-3 rounded-lg border cursor-pointer transition-all duration-200
                ${config.bg}
                ${isCurrent ? "ring-2 ring-blue-400 dark:ring-blue-500 shadow-md scale-[1.02]" : "opacity-60 hover:opacity-80"}
                ${isPast ? "opacity-50" : ""}
              `}
            >
              <div className="flex items-start gap-2">
                <span className="text-sm mt-0.5 shrink-0">{config.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-medium text-zinc-400 uppercase">{config.label}</span>
                    {step.toolName && (
                      <span className="text-xs px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 font-mono">
                        {getToolDisplayName(step.toolName)}
                      </span>
                    )}
                    <span className="text-xs text-zinc-400 ml-auto">#{i + 1}</span>
                  </div>
                  <div className="text-sm text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap break-words line-clamp-3">
                    {step.content.length > 300 ? step.content.slice(0, 300) + "..." : step.content}
                  </div>
                  {step.toolInput && Object.keys(step.toolInput).length > 0 && (
                    <div className="mt-1.5">
                      <code className="text-xs bg-black/5 dark:bg-white/5 rounded px-1.5 py-0.5 text-zinc-500 dark:text-zinc-400 max-w-full break-all line-clamp-1">
                        {JSON.stringify(step.toolInput)}
                      </code>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
