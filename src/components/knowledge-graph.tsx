"use client"

import { useMemo, useCallback, useEffect, useRef } from "react"
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  BackgroundVariant,
  MarkerType,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { usePlaybackStore } from "@/hooks/use-playback"
import { buildGraph, type GraphNode } from "@/lib/graph-builder"
import { AgentNode } from "@/components/agent-node"

const nodeTypes = { agentNode: AgentNode }

export function KnowledgeGraph() {
  const steps = usePlaybackStore((s) => s.steps)
  const currentStep = usePlaybackStore((s) => s.currentStep)
  const setCurrentStep = usePlaybackStore((s) => s.setCurrentStep)
  const instance = usePlaybackStore((s) => s.instance)
  const containerRef = useRef<HTMLDivElement>(null)

  const graphData = useMemo(() => buildGraph(steps, currentStep), [steps, currentStep])

  const initialNodes: Node[] = useMemo(
    () =>
      graphData.nodes.map((n) => ({
        id: n.id,
        type: "agentNode",
        position: { x: (n as GraphNode & { x: number }).x, y: (n as GraphNode & { y: number }).y },
        data: {
          ...n,
          isCurrent: n.stepIndex === currentStep,
        },
      })),
    [graphData.nodes, currentStep]
  )

  const initialEdges: Edge[] = useMemo(
    () =>
      graphData.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label,
        type: "smoothstep",
        animated: e.animated,
        style: {
          stroke: e.type === "file_access" ? "#10b981" : e.type === "reasoning" ? "#a855f7" : "#71717a",
          strokeWidth: e.type === "file_access" ? 1.5 : 1,
          strokeDasharray: e.type === "reasoning" ? "5 5" : "none",
        },
        labelStyle: { fontSize: 9, fill: "#a1a1aa" },
        markerEnd: { type: MarkerType.ArrowClosed, width: 12, height: 12, color: "#71717a" },
      })),
    [graphData.edges]
  )

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

  useEffect(() => {
    setNodes(initialNodes)
    setEdges(initialEdges)
  }, [initialNodes, initialEdges, setNodes, setEdges])

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      const data = node.data as unknown as (GraphNode & { stepIndex?: number })
      if (data.stepIndex !== undefined) {
        setCurrentStep(data.stepIndex)
      }
    },
    [setCurrentStep]
  )

  if (steps.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-400">
        <p className="text-sm">Upload trajectory.json to see the knowledge graph</p>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="w-full h-full flex flex-col">
      <div className="absolute top-2 left-4 z-10 flex items-center gap-3 text-xs text-zinc-400 pointer-events-none">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-purple-400" /> Thought
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Tool Call
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> File
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-400" /> Response
        </span>
      </div>

      {instance && (
        <div className="absolute top-2 right-4 z-10 text-[11px] text-zinc-400 pointer-events-none max-w-[300px] truncate">
          {instance.instance_id}
        </div>
      )}

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.1}
        maxZoom={2}
        attributionPosition="bottom-left"
        className="bg-zinc-50 dark:bg-zinc-900"
      >
        <Controls
          className="!bg-white dark:!bg-zinc-800 !border-zinc-200 dark:!border-zinc-700 !rounded-lg !shadow-sm"
          position="bottom-right"
        />
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="#d4d4d8" />
        <MiniMap
          nodeColor={(n) => {
            const d = n.data as unknown as GraphNode
            switch (d?.type) {
              case "thought":
                return "#a855f7"
              case "toolCall":
                return "#f59e0b"
              case "file":
                return "#10b981"
              case "text":
                return "#3b82f6"
              case "start":
                return "#22c55e"
              case "end":
                return "#ef4444"
              default:
                return "#71717a"
            }
          }}
          className="!bg-white dark:!bg-zinc-800 !border-zinc-200 dark:!border-zinc-700 !rounded-lg"
          maskColor="rgba(0,0,0,0.1)"
        />
      </ReactFlow>
    </div>
  )
}
