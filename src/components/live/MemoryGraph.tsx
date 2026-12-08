import { useId, useState } from "react";
import { ArrowDown, MessageSquare, Quote } from "lucide-react";
import { cn } from "@/lib/utils";
import { SimulationNote } from "./StatusToken";

const CONVERSATIONS = [
  {
    id: "monday",
    when: "Monday · 10:05",
    speaker: "You",
    quote: "I’ll send you the proposal by Friday, Aisha.",
    detail: "A promise and a deadline",
  },
  {
    id: "wednesday",
    when: "Wednesday · 16:40",
    speaker: "Aisha",
    quote: "Please add the revised pricing before you send the proposal.",
    detail: "One more detail to remember",
  },
] as const;

const QUESTIONS = [
  {
    question: "What do I still need to do for Aisha?",
    answer: "Update the pricing. Send the proposal by Friday.",
    explanation:
      "You promised the proposal on Monday. Aisha added the pricing update on Wednesday.",
    sources: ["monday", "wednesday"],
  },
  {
    question: "When did I promise to send it?",
    answer: "By Friday.",
    explanation: "That’s the deadline you gave Aisha in Monday’s conversation.",
    sources: ["monday"],
  },
] as const;

/** Show the original words and their useful answer together, from the start. */
export function MemoryGraph({ className }: { className?: string }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const id = useId();
  const answer = QUESTIONS[questionIndex]!;

  return (
    <div className={cn("memory-demo", className)}>
      <div className="memory-demo-heading">
        <MessageSquare size={18} aria-hidden />
        <p>Two conversations about the same proposal</p>
      </div>

      <div className="memory-conversations">
        {CONVERSATIONS.map((conversation) => (
          <article
            key={conversation.id}
            id={`${id}-${conversation.id}`}
            className="memory-conversation"
            data-referenced={answer.sources.some(
              (source) => source === conversation.id,
            )}
            tabIndex={-1}
          >
            <div className="memory-conversation-meta">
              <p>{conversation.when}</p>
              <span>{conversation.speaker}</span>
            </div>
            <blockquote>“{conversation.quote}”</blockquote>
            <p className="memory-conversation-detail">{conversation.detail}</p>
          </article>
        ))}
      </div>

      <div className="memory-connection">
        <ArrowDown size={17} aria-hidden />
        <p>Audaxity connects the details, even days later.</p>
      </div>

      <div className="memory-recall">
        <div className="memory-questions">
          <p className="memory-label">On Friday, you ask</p>
          <div className="memory-question-options" aria-label="Try a question">
            {QUESTIONS.map((item, index) => (
              <button
                key={item.question}
                type="button"
                aria-pressed={questionIndex === index}
                onClick={() => setQuestionIndex(index)}
              >
                <MessageSquare size={16} aria-hidden />
                <span>{item.question}</span>
              </button>
            ))}
          </div>
          <p className="memory-question-hint">Try either question.</p>
        </div>

        <div className="memory-answer">
          <p className="memory-label">Audaxity remembers</p>
          <div className="memory-answer-copy" role="status" aria-atomic="true">
            <h4>{answer.answer}</h4>
            <p>{answer.explanation}</p>
          </div>
          <div className="memory-sources">
            <p>
              <Quote size={14} aria-hidden /> Check the original words
            </p>
            {CONVERSATIONS.filter((conversation) =>
              answer.sources.some((source) => source === conversation.id),
            ).map((conversation) => (
              <a key={conversation.id} href={`#${id}-${conversation.id}`}>
                {conversation.when}
              </a>
            ))}
          </div>
        </div>
      </div>

      <SimulationNote className="memory-demo-note">
        Example conversations · interactive product preview
      </SimulationNote>
    </div>
  );
}
