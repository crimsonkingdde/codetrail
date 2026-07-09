"use client"

import dynamic from "next/dynamic"
import { usePlaybackStore } from "@/hooks/use-playback"
import { useMemo } from "react"

const MonacoDiffEditor = dynamic(() => import("@monaco-editor/react").then((m) => m.DiffEditor), { ssr: false })

function buildLeftRight(initial: Record<string, string>, diff: string): { left: string; right: string; filename: string } | null {
  const files = Object.entries(initial)
  if (files.length === 0) return null

  const [filename, content] = files[0]

  let patched = content
  const lines = diff.split("\n")
  try {
    let i = 0
    while (i < lines.length) {
      if (lines[i].startsWith("@@")) {
        const match = lines[i].match(/@@ -(\d+),?\d* \+(\d+),?\d* @@/)
        if (match) {
          const origLine = parseInt(match[1]) - 1
          const newLines: string[] = []
          i++
          while (i < lines.length && !lines[i].startsWith("@@") && !lines[i].startsWith("diff")) {
            if (lines[i].startsWith("+")) newLines.push(lines[i].slice(1))
            else if (lines[i].startsWith("-")) { /* skip */ }
            else { newLines.push(lines[i].startsWith(" ") ? lines[i].slice(1) : lines[i]) }
            i++
          }
          const origSplit = patched.split("\n")
          const before = origSplit.slice(0, origLine)
          const after = origSplit.slice(origLine + 1)
          patched = [...before, ...newLines, ...after].join("\n")
          continue
        }
      }
      i++
    }
  } catch {
    return { left: content, right: diff, filename }
  }

  return { left: content, right: patched, filename }
}

export function CodeDiffViewer() {
  const data = usePlaybackStore((s) => s.data)

  const diffData = useMemo(() => {
    if (!data?.instance.git_context) return null
    const { initial_state, final_diff } = data.instance.git_context
    return buildLeftRight(initial_state, final_diff)
  }, [data])

  if (!diffData) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-400 dark:text-zinc-500">
        <p className="text-sm">No diff data available</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center px-4 py-2 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900">
        <svg className="w-4 h-4 text-zinc-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
        </svg>
        <span className="text-xs font-mono text-zinc-500 truncate">{diffData.filename}</span>
      </div>
      <div className="flex-1">
        <MonacoDiffEditor
          original={diffData.left}
          modified={diffData.right}
          language="python"
          theme="vs-dark"
          options={{
            readOnly: true,
            renderSideBySide: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            fontSize: 13,
            lineNumbers: "on",
          }}
        />
      </div>
    </div>
  )
}
