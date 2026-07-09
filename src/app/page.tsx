"use client"

import { useState } from "react"
import { TrajectoryUploader } from "@/components/trajectory-uploader"
import { Timeline } from "@/components/timeline"
import { StepDetail } from "@/components/step-detail"
import { PlaybackControls } from "@/components/playback-controls"
import { CodeDiffViewer } from "@/components/code-diff-viewer"
import { AgentDashboard } from "@/components/agent-dashboard"
import { KnowledgeGraph } from "@/components/knowledge-graph"
import { usePlaybackStore } from "@/hooks/use-playback"

type Tab = "trajectory" | "diff" | "dashboard" | "graph"

const TAB_LABELS: Record<Tab, string> = {
  trajectory: "Timeline",
  diff: "Diff View",
  dashboard: "Dashboard",
  graph: "Graph",
}

export default function Home() {
  const data = usePlaybackStore((s) => s.data)
  const [tab, setTab] = useState<Tab>("trajectory")

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">CodeTrail</h1>
            <p className="text-xs text-zinc-400">Agentic Coding Trajectory Viewer</p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg p-0.5">
          {(Object.keys(TAB_LABELS) as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                tab === t
                  ? "bg-white dark:bg-zinc-700 shadow-sm text-zinc-900 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              }`}
            >
              {TAB_LABELS[t]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
          >
            GitHub
          </a>
        </div>
      </header>

      {/* Main Content */}
      {!data ? (
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-lg">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
                <svg className="w-9 h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold tracking-tight mb-2">CodeTrail</h1>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-md mx-auto">
                Visualize and replay agentic coding trajectories. Drop a trajectory.json to see the agent&apos;s thought process, tool calls, and code changes.
              </p>
            </div>
            <TrajectoryUploader />
          </div>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          {tab === "trajectory" && (
            <>
              <div className="w-72 border-r border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden shrink-0">
                <Timeline />
              </div>
              <div className="flex-1 flex flex-col overflow-hidden">
                <StepDetail />
                <PlaybackControls />
              </div>
            </>
          )}
          {tab === "graph" && (
            <div className="flex-1 relative">
              <KnowledgeGraph />
            </div>
          )}
          {tab === "diff" && <CodeDiffViewer />}
          {tab === "dashboard" && (
            <div className="flex-1 overflow-y-auto">
              <AgentDashboard />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
