import { motion } from "motion/react";
import { AgentStep } from "../types";
import { Loader2, CheckCircle2, Circle, AlertCircle } from "lucide-react";

interface AgentMonitorProps {
  steps: AgentStep[];
  isActive: boolean;
}

export default function AgentMonitor({ steps, isActive }: AgentMonitorProps) {
  if (!isActive) return null;

  return (
    <div className="bg-academic-cream border border-stone-200 rounded-xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-stone-100 pb-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <h3 className="font-sans font-medium text-sm text-stone-800 uppercase tracking-widest">
            AI Agent Pipeline Monitor
          </h3>
        </div>
        <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
          Running Workflow
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((step, index) => {
          const isRunning = step.status === "running";
          const isCompleted = step.status === "completed";
          const isFailed = step.status === "failed";

          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`flex items-start gap-3 p-3 rounded-lg border transition-all ${
                isRunning
                  ? "bg-amber-50/50 border-amber-200 shadow-xs"
                  : isCompleted
                  ? "bg-emerald-50/20 border-emerald-100"
                  : isFailed
                  ? "bg-red-50/50 border-red-200"
                  : "bg-stone-50/50 border-stone-100 opacity-60"
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {isRunning && (
                  <Loader2 className="w-5 h-5 text-amber-600 animate-spin" />
                )}
                {isCompleted && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                )}
                {isFailed && (
                  <AlertCircle className="w-5 h-5 text-red-600 animate-pulse" />
                )}
                {!isRunning && !isCompleted && !isFailed && (
                  <Circle className="w-5 h-5 text-stone-300" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={`text-sm font-medium truncate ${
                      isRunning
                        ? "text-amber-900"
                        : isCompleted
                        ? "text-emerald-900"
                        : isFailed
                        ? "text-red-900"
                        : "text-stone-700"
                    }`}
                  >
                    Step {index + 1}: {step.label}
                  </p>
                </div>
                <p
                  className={`text-xs mt-0.5 truncate ${
                    isRunning
                      ? "text-amber-700 font-medium"
                      : isCompleted
                      ? "text-emerald-700"
                      : "text-stone-400"
                  }`}
                >
                  {step.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
