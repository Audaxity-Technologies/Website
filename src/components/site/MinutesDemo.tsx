import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type Stage = "capture" | "understand" | "structure" | "act";

const captions: Record<Stage, string> = {
  capture: "Nothing structured yet — just what was said in class.",
  understand:
    "AI is reading the lecture for key topics, concepts, and locations.",
  structure:
    "The lecture is now organized into proper notes with diagrams and flowcharts.",
  act: "This is where study guides, exam prep, and flashcards are created automatically.",
};

export function MinutesDemo() {
  const [activeStage, setActiveStage] = useState<Stage>("understand");
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.2 },
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const setStage = (stage: Stage) => {
    setActiveStage(stage);
  };

  return (
    <div ref={containerRef} className="max-w-5xl mx-auto">
      {/* Panel */}
      <div className="border border-border rounded-2xl overflow-hidden max-w-[900px] bg-background">
        {/* Panel Header */}
        <div className="flex items-center gap-2.5 px-5 py-3.5 border-b border-border text-xs md:text-[12.5px] text-muted-foreground">
          <span className="w-1.5 h-1.5 rounded-full bg-ember" />
          <strong className="text-foreground font-bold">Minutes</strong> · your
          course, understood
          <span className="ml-auto tracking-wide">
            BIO-101 · Introduction to Biology
          </span>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border">
          {(["capture", "understand", "structure", "act"] as Stage[]).map(
            (stage) => (
              <button
                key={stage}
                onClick={() => setStage(stage)}
                className={cn(
                  "flex-1 text-center py-3 px-2 text-xs md:text-[13px] tracking-wide cursor-pointer border-b-2 transition-all duration-200 select-none",
                  activeStage === stage
                    ? "text-foreground font-semibold border-ember"
                    : "text-muted-foreground border-transparent",
                )}
              >
                {stage.charAt(0).toUpperCase() + stage.slice(1)}
              </button>
            ),
          )}
        </div>

        {/* Panel Body */}
        <div className="p-6 min-h-[280px]">
          {activeStage === "capture" && (
            <div
              className={cn(
                "space-y-6",
                isVisible && "animate-in fade-in duration-400",
              )}
            >
              {/* Waveform */}
              <div className="border border-border rounded-xl p-5 bg-[#EFE8D8]/30">
                <div className="text-[10.5px] tracking-widest font-bold mb-4 text-ember">
                  LIVE LECTURE AUDIO
                </div>
                <div className="flex items-center gap-1 h-16">
                  {[...Array(32)].map((_, i) => (
                    <span
                      key={i}
                      className="w-1 bg-ember/60 rounded-full animate-pulse"
                      style={{
                        animationDelay: `${i * 0.05}s`,
                        height: `${20 + Math.random() * 35}px`,
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Transcript */}
              <div className="border border-border bg-background rounded-xl p-5 md:p-6 text-sm md:text-[14.5px] leading-relaxed">
                <div className="flex justify-between text-xs text-muted-foreground tracking-wide mb-3.5 pb-2.5 border-b border-border">
                  <span>BIO-101 · Lecture 15</span>
                  <span>Monday, 10:00 AM</span>
                </div>
                <p>
                  "so today we're covering photosynthesis, the process by which
                  plants convert light energy into chemical energy. It happens
                  in the chloroplasts, specifically using chlorophyll to absorb
                  sunlight. The inputs are carbon dioxide and water, and the
                  outputs are glucose and oxygen. This will be on next week's
                  exam, so make sure you review the light-dependent reactions
                  and Calvin cycle diagrams from Chapter 8."
                </p>
              </div>
            </div>
          )}

          {activeStage === "understand" && (
            <div
              className={cn(
                "space-y-6",
                isVisible && "animate-in fade-in duration-400",
              )}
            >
              <p className="text-sm text-muted-foreground italic">
                {captions[activeStage]}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="border border-border rounded-xl p-4 bg-[#EFE8D8]/30">
                  <div className="text-[10.5px] tracking-widest font-bold mb-2 text-ember">
                    TOPIC
                  </div>
                  <div className="text-[14.5px] leading-6">Photosynthesis</div>
                </div>
                <div className="border border-border rounded-xl p-4 bg-[#EFE8D8]/30">
                  <div className="text-[10.5px] tracking-widest font-bold mb-2 text-ember">
                    LOCATION
                  </div>
                  <div className="text-[14.5px] leading-6">
                    Chloroplasts in plant cells
                  </div>
                </div>
                <div className="border border-border rounded-xl p-4 bg-[#EFE8D8]/30">
                  <div className="text-[10.5px] tracking-widest font-bold mb-2 text-ember">
                    KEY CONCEPT
                  </div>
                  <div className="text-[14.5px] leading-6">
                    Light energy → Chemical energy
                  </div>
                </div>
                <div className="border border-border rounded-xl p-4 bg-[#EFE8D8]/30">
                  <div className="text-[10.5px] tracking-widest font-bold mb-2 text-ember">
                    PIGMENT
                  </div>
                  <div className="text-[14.5px] leading-6">
                    Chlorophyll absorbs sunlight
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeStage === "structure" && (
            <div
              className={cn(
                "space-y-6",
                isVisible && "animate-in fade-in duration-400",
              )}
            >
              <p className="text-sm text-muted-foreground italic">
                {captions[activeStage]}
              </p>
              {/* Flowchart */}
              <div className="border border-border rounded-xl p-5 bg-[#EFE8D8]/30">
                <div className="text-[10.5px] tracking-widest font-bold mb-4 text-violet">
                  PHOTOSYNTHESIS FLOWCHART
                </div>
                <div className="flex flex-col md:flex-row items-center gap-3 text-sm">
                  <div className="border border-border bg-background rounded-lg px-4 py-2 text-center">
                    <div className="font-medium">Sunlight</div>
                    <div className="text-xs text-muted-foreground">
                      Energy source
                    </div>
                  </div>
                  <div className="text-muted-foreground">→</div>
                  <div className="border border-border bg-background rounded-lg px-4 py-2 text-center">
                    <div className="font-medium">Chlorophyll</div>
                    <div className="text-xs text-muted-foreground">
                      Absorbs light
                    </div>
                  </div>
                  <div className="text-muted-foreground">→</div>
                  <div className="border border-border bg-background rounded-lg px-4 py-2 text-center">
                    <div className="font-medium">Chloroplasts</div>
                    <div className="text-xs text-muted-foreground">
                      Site of reaction
                    </div>
                  </div>
                  <div className="text-muted-foreground">→</div>
                  <div className="border border-border bg-background rounded-lg px-4 py-2 text-center">
                    <div className="font-medium">Glucose + O₂</div>
                    <div className="text-xs text-muted-foreground">
                      Products
                    </div>
                  </div>
                </div>
              </div>

              {/* Input/Output Table */}
              <div className="border border-border rounded-xl p-5 bg-[#EFE8D8]/30">
                <div className="text-[10.5px] tracking-widest font-bold mb-4 text-violet">
                  INPUTS & OUTPUTS
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs font-medium text-muted-foreground mb-2">
                      INPUTS
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-ember"></span>
                        Carbon dioxide (CO₂)
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-ember"></span>
                        Water (H₂O)
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-ember"></span>
                        Sunlight energy
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-muted-foreground mb-2">
                      OUTPUTS
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-violet"></span>
                        Glucose (C₆H₁₂O₆)
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-violet"></span>
                        Oxygen (O₂)
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Key Processes */}
              <div className="border border-border rounded-xl p-5 bg-[#EFE8D8]/30">
                <div className="text-[10.5px] tracking-widest font-bold mb-4 text-violet">
                  KEY PROCESSES (Chapter 8)
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex gap-3">
                    <span className="text-violet font-medium min-w-[180px]">
                      Light-dependent reactions
                    </span>
                    <span className="text-muted-foreground">
                      Convert light energy to ATP and NADPH
                    </span>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-violet font-medium min-w-[180px]">
                      Calvin cycle
                    </span>
                    <span className="text-muted-foreground">
                      Uses ATP and NADPH to produce glucose
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeStage === "act" && (
            <div
              className={cn(
                "space-y-6",
                isVisible && "animate-in fade-in duration-400",
              )}
            >
              <p className="text-sm text-muted-foreground italic">
                {captions[activeStage]}
              </p>
              <div className="flex items-start gap-3 py-3 border-b border-border text-[14.5px]">
                <div className="w-[18px] h-[18px] rounded-full bg-violet text-white text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  Study guide generated — Photosynthesis with flowcharts and
                  diagrams
                </div>
              </div>
              <div className="flex items-start gap-3 py-3 border-b border-border text-[14.5px]">
                <div className="w-[18px] h-[18px] rounded-full bg-violet text-white text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  Flashcards created — Light-dependent reactions and Calvin
                  cycle
                </div>
              </div>
              <div className="flex items-start gap-3 py-3 border-b border-border text-[14.5px]">
                <div className="w-[18px] h-[18px] rounded-full bg-violet text-white text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  ✓
                </div>
                <div>Exam reminder set — Next week, Chapter 8 diagrams</div>
              </div>
              <div className="flex items-start gap-3 py-3 text-[14.5px]">
                <div className="w-[18px] h-[18px] rounded-full bg-violet text-white text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  Now you can ask: "Explain the Calvin cycle step by step"
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
