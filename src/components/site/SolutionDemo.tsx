import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type Stage = "capture" | "understand" | "structure" | "act";

const tagsByStage: Record<Stage, string[]> = {
  capture: [],
  understand: ["blocker", "reschedule", "deckupdate", "friday"],
  structure: ["blocker", "reschedule", "deckupdate", "friday", "trigger"],
  act: ["reschedule", "deckupdate", "trigger"],
};

const captions: Record<Stage, string> = {
  capture: "Nothing structured yet — just what was said.",
  understand:
    "AI is reading for who, what, and why — not yet deciding anything.",
  structure: "The conversation is now a record someone could act on directly.",
  act: "This is the only stage where something actually happens in the world.",
};

export function SolutionDemo() {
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

  const activeTags = tagsByStage[activeStage];
  const color =
    activeStage === "capture" || activeStage === "understand"
      ? "ember"
      : "violet";

  return (
    <div ref={containerRef} className="max-w-4xl mx-auto">
      {/* Transcript */}
      <div className="border border-border bg-background rounded-xl p-5 md:p-6 mb-9 text-sm md:text-[14.5px] leading-relaxed">
        <div className="flex justify-between text-xs text-muted-foreground tracking-wide mb-3.5 pb-2.5 border-b border-border">
          <span>Family call · Sunday evening</span>
          <span>7:40 PM</span>
        </div>
        <div>
          <span className="font-bold mr-1">Son:</span>{" "}
          <span
            className={cn(
              "rounded px-1 transition-all duration-350",
              activeTags.includes("blocker")
                ? "bg-ember/18 shadow-[inset_0_0_0_1px_rgba(217,122,63,0.3)]"
                : "bg-transparent shadow-none",
            )}
            data-tag="blocker"
          >
            Doctor said continue the BP tablet twice a day, morning and night,
            and get a blood test done before the next visit.
          </span>
        </div>
        <div>
          <span className="font-bold mr-1">Mother:</span>{" "}
          <span
            className={cn(
              "rounded px-1 transition-all duration-350",
              activeTags.includes("deckupdate")
                ? "bg-ember/18 shadow-[inset_0_0_0_1px_rgba(217,122,63,0.3)]"
                : "bg-transparent shadow-none",
            )}
            data-tag="deckupdate"
          >
            Okay — which day is the next visit again? I always forget.
          </span>
        </div>
        <div>
          <span className="font-bold mr-1">Son:</span>{" "}
          <span
            className={cn(
              "rounded px-1 transition-all duration-350",
              activeTags.includes("friday")
                ? "bg-ember/18 shadow-[inset_0_0_0_1px_rgba(217,122,63,0.3)]"
                : "bg-transparent shadow-none",
            )}
            data-tag="friday"
          >
            Third Saturday of next month.
          </span>{" "}
          <span
            className={cn(
              "rounded px-1 transition-all duration-350",
              activeTags.includes("trigger")
                ? "bg-ember/18 shadow-[inset_0_0_0_1px_rgba(217,122,63,0.3)]"
                : "bg-transparent shadow-none",
            )}
            data-tag="trigger"
          >
            And no salty food till then, doctor was very strict about that.
          </span>
        </div>
      </div>

      <p className="text-sm text-muted-foreground italic mb-10 max-w-[640px]">
        {captions[activeStage]}
      </p>

      {/* Panel */}
      <div className="border border-border rounded-2xl overflow-hidden max-w-[900px] bg-background">
        {/* Panel Header */}
        <div className="flex items-center gap-2.5 px-5 py-3.5 border-b border-border text-xs md:text-[12.5px] text-muted-foreground">
          <span className="w-1.5 h-1.5 rounded-full bg-ember" />
          <strong className="text-foreground font-bold">Audaxity</strong> · same
          conversation, structured
          <span className="ml-auto tracking-wide">
            Any conversation, structured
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
        <div className="p-6 min-h-[240px]">
          {activeStage === "capture" && (
            <div
              className={cn(
                "text-[14.5px] leading-8",
                isVisible && "animate-in fade-in duration-400",
              )}
            >
              Just the phone call, written down as it happened — nothing left
              out, nothing understood yet.
            </div>
          )}

          {activeStage === "understand" && (
            <div
              className={cn(
                "grid grid-cols-1 md:grid-cols-2 gap-3.5",
                isVisible && "animate-in fade-in duration-400",
              )}
            >
              <div className="border border-border rounded-xl p-4 bg-[#EFE8D8]/30">
                <div className="text-[10.5px] tracking-widest font-bold mb-2 text-ember">
                  MEDICINE
                </div>
                <div className="text-[14.5px] leading-6">
                  BP tablet, twice a day — morning and night
                </div>
              </div>
              <div className="border border-border rounded-xl p-4 bg-[#EFE8D8]/30">
                <div className="text-[10.5px] tracking-widest font-bold mb-2 text-ember">
                  TEST NEEDED
                </div>
                <div className="text-[14.5px] leading-6">
                  Blood test, before the next visit
                </div>
              </div>
              <div className="border border-border rounded-xl p-4 bg-[#EFE8D8]/30">
                <div className="text-[10.5px] tracking-widest font-bold mb-2 text-ember">
                  NEXT APPOINTMENT
                </div>
                <div className="text-[14.5px] leading-6">
                  Third Saturday of next month
                </div>
              </div>
              <div className="border border-border rounded-xl p-4 bg-[#EFE8D8]/30">
                <div className="text-[10.5px] tracking-widest font-bold mb-2 text-ember">
                  RESTRICTION
                </div>
                <div className="text-[14.5px] leading-6">
                  No salty food until the next visit
                </div>
              </div>
            </div>
          )}

          {activeStage === "structure" && (
            <div
              className={cn(
                "border border-border rounded-xl p-5 md:p-6 bg-[#EFE8D8]/30",
                isVisible && "animate-in fade-in duration-400",
              )}
            >
              <div className="flex gap-3.5 py-2.5 border-b border-border text-[14.5px]">
                <div className="min-w-[150px] text-[11px] tracking-widest font-bold text-violet pt-0.5">
                  MEDICINE SCHEDULE
                </div>
                <div>BP tablet — 2x daily, morning & night</div>
              </div>
              <div className="flex gap-3.5 py-2.5 border-b border-border text-[14.5px]">
                <div className="min-w-[150px] text-[11px] tracking-widest font-bold text-violet pt-0.5">
                  TEST TO BOOK
                </div>
                <div>Blood test, before next appointment</div>
              </div>
              <div className="flex gap-3.5 py-2.5 border-b border-border text-[14.5px]">
                <div className="min-w-[150px] text-[11px] tracking-widest font-bold text-violet pt-0.5">
                  NEXT APPOINTMENT
                </div>
                <div>3rd Saturday, next month</div>
              </div>
              <div className="flex gap-3.5 py-2.5 text-[14.5px]">
                <div className="min-w-[150px] text-[11px] tracking-widest font-bold text-violet pt-0.5">
                  DIET NOTE
                </div>
                <div>Avoid salty food until then</div>
              </div>
            </div>
          )}

          {activeStage === "act" && (
            <div className={cn(isVisible && "animate-in fade-in duration-400")}>
              <div className="flex items-start gap-3 py-3 border-b border-border text-[14.5px]">
                <div className="w-[18px] h-[18px] rounded-full bg-violet text-white text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  ✓
                </div>
                <div>Daily medicine reminder set — morning and night</div>
              </div>
              <div className="flex items-start gap-3 py-3 border-b border-border text-[14.5px]">
                <div className="w-[18px] h-[18px] rounded-full bg-violet text-white text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  ✓
                </div>
                <div>Blood test reminder added, a week before the visit</div>
              </div>
              <div className="flex items-start gap-3 py-3 text-[14.5px]">
                <div className="w-[18px] h-[18px] rounded-full bg-violet text-white text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  Appointment saved to the calendar — no more "which day was it
                  again?"
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
