import { create } from "zustand"
import type { ParsedStep, Instance, AgentMetadata, TrajectoryStats } from "@/types/trajectory"
import { parseTrajectory, computeStats } from "@/lib/parser"
import type { Trajectory } from "@/types/trajectory"

interface PlaybackStore {
  data: Trajectory | null
  steps: ParsedStep[]
  instance: Instance | null
  metadata: AgentMetadata | null
  instruction: string
  stats: TrajectoryStats | null
  currentStep: number
  totalSteps: number
  isPlaying: boolean
  playbackSpeed: number
  fileName: string

  loadTrajectory: (json: Trajectory, name: string) => void
  setCurrentStep: (index: number) => void
  nextStep: () => void
  prevStep: () => void
  togglePlayback: () => void
  setPlaybackSpeed: (speed: number) => void
  reset: () => void
}

export const usePlaybackStore = create<PlaybackStore>((set, get) => ({
  data: null,
  steps: [],
  instance: null,
  metadata: null,
  instruction: "",
  stats: null,
  currentStep: 0,
  totalSteps: 0,
  isPlaying: false,
  playbackSpeed: 1,
  fileName: "",

  loadTrajectory: (json: Trajectory, name: string) => {
    const { steps, instance, metadata, instruction } = parseTrajectory(json)
    const stats = computeStats(steps)
    set({
      data: json,
      steps,
      instance,
      metadata,
      instruction,
      stats,
      currentStep: 0,
      totalSteps: steps.length,
      isPlaying: false,
      fileName: name,
    })
  },

  setCurrentStep: (index: number) => set({ currentStep: Math.max(0, Math.min(index, get().totalSteps - 1)) }),

  nextStep: () => {
    const { currentStep, totalSteps } = get()
    if (currentStep < totalSteps - 1) set({ currentStep: currentStep + 1 })
    else set({ isPlaying: false })
  },

  prevStep: () => {
    const { currentStep } = get()
    if (currentStep > 0) set({ currentStep: currentStep - 1 })
  },

  togglePlayback: () => {
    const isPlaying = !get().isPlaying
    set({ isPlaying })
  },

  setPlaybackSpeed: (speed: number) => set({ playbackSpeed: speed }),

  reset: () =>
    set({
      data: null,
      steps: [],
      instance: null,
      metadata: null,
      instruction: "",
      stats: null,
      currentStep: 0,
      totalSteps: 0,
      isPlaying: false,
      fileName: "",
    }),
}))
