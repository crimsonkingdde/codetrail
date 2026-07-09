import { useCallback, useState } from "react"
import { usePlaybackStore } from "@/hooks/use-playback"
import type { Trajectory } from "@/types/trajectory"

export function TrajectoryUploader() {
  const loadTrajectory = usePlaybackStore((s) => s.loadTrajectory)
  const reset = usePlaybackStore((s) => s.reset)
  const fileName = usePlaybackStore((s) => s.fileName)
  const data = usePlaybackStore((s) => s.data)
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loadingSample, setLoadingSample] = useState(false)

  const parseAndLoad = useCallback(
    (text: string, name: string) => {
      setError(null)
      try {
        const json = JSON.parse(text) as Trajectory
        if (!json.trajectory || !json.instance) {
          setError("Invalid trajectory.json format: missing 'trajectory' or 'instance' fields")
          return
        }
        loadTrajectory(json, name)
      } catch {
        setError("Failed to parse JSON file")
      }
    },
    [loadTrajectory]
  )

  const processFile = useCallback(
    (file: File) => {
      setError(null)
      if (!file.name.endsWith(".json")) {
        setError("Please upload a .json file")
        return
      }
      const reader = new FileReader()
      reader.onload = (e) => parseAndLoad(e.target?.result as string, file.name)
      reader.readAsText(file)
    },
    [parseAndLoad]
  )

  const loadSample = useCallback(async () => {
    setLoadingSample(true)
    setError(null)
    try {
      const res = await fetch("/sample-trajectory.json")
      const text = await res.text()
      parseAndLoad(text, "sample-trajectory.json")
    } catch {
      setError("Failed to load sample")
    } finally {
      setLoadingSample(false)
    }
  }, [parseAndLoad])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      const file = e.dataTransfer.files[0]
      if (file) processFile(file)
    },
    [processFile]
  )

  if (data) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 rounded-xl">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <svg className="w-5 h-5 text-emerald-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300 truncate">{fileName}</span>
        </div>
        <button
          onClick={reset}
          className="text-sm text-emerald-600 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-200 underline shrink-0"
        >
          Reset
        </button>
      </div>
    )
  }

  return (
    <div
      className={`relative border-2 border-dashed rounded-xl p-10 text-center transition-all cursor-pointer
        ${dragOver ? "border-blue-400 bg-blue-50 dark:bg-blue-950" : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500"}
      `}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => document.getElementById("file-input")?.click()}
    >
      <input
        id="file-input"
        type="file"
        accept=".json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) processFile(file)
        }}
      />
      <svg className="w-12 h-12 mx-auto mb-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
      </svg>
      <p className="text-zinc-600 dark:text-zinc-300 font-medium">
        Drop <code className="px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded text-sm">trajectory.json</code> here
      </p>
      <p className="text-sm text-zinc-400 mt-1">or click to browse</p>
      {error && <p className="text-sm text-red-500 mt-2">{error}</p>}
      <div className="mt-4">
        <button
          onClick={(e) => { e.stopPropagation(); loadSample() }}
          disabled={loadingSample}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors disabled:opacity-50"
        >
          {loadingSample ? (
            <>
              <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Loading...
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
              Load Sample
            </>
          )}
        </button>
      </div>
    </div>
  )
}
