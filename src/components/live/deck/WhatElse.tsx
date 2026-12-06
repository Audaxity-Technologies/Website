import { useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  FileDown,
  FileSearch,
  Layers,
  Volume2,
} from "lucide-react";
import { StatusToken, type Status } from "../StatusToken";

/**
 * Capabilities that exist in the product but had no place on the site.
 *
 * Each one is written from what the code actually does, with its own status,
 * and the ones that are not built are not here at all. The detail lines are
 * the specifics a teacher would ask about — "editable, or a PDF?" — because
 * that is where this differs from a generic AI tool.
 */

type Feature = {
  key: string;
  icon: typeof FileDown;
  title: string;
  line: string;
  status: Status;
  statusLabel?: string;
  detail: string[];
};

const FEATURES: Feature[] = [
  {
    key: "pptx",
    icon: FileDown,
    title: "The deck downloads as a real PowerPoint",
    line: "Not a PDF of a mock-up. A .pptx you open and edit.",
    status: "working",
    detail: [
      "Native editable diagrams, charts and tables — not pictures of them",
      "Speaker notes come with the file",
      "Code samples arrive syntax-highlighted",
      "Images are openly licensed only, with the credit on the slide",
    ],
  },
  {
    key: "approval",
    icon: CheckCircle2,
    title: "Nothing reaches students until you approve it",
    line: "Notes are drafts until a teacher says otherwise.",
    status: "working",
    detail: [
      "Generated notes start as a draft only you can see",
      "Edit them, then approve or reject",
      "Students see approved notes and nothing else",
    ],
  },
  {
    key: "spoken",
    icon: Volume2,
    title: "The notes can read themselves aloud",
    line: "A spoken version of the lecture, tied to the notes on screen.",
    status: "working",
    detail: [
      "The script is anchored to real passages in the note",
      "A passage it cannot anchor to is dropped rather than invented",
      "Falls back to the browser's own voice if audio is unavailable",
    ],
  },
  {
    key: "mastery",
    icon: BarChart3,
    title: "Mastery that admits when it doesn't know",
    line: "“Not enough evidence” is an answer, not a zero.",
    status: "working",
    detail: [
      "Per-topic strength with the number of questions behind it",
      "Unassessed and weak are kept apart, never merged",
      "A question only counts once a teacher has confirmed its topic",
      "Below five assessed students, class averages are withheld",
    ],
  },
  {
    key: "pyq",
    icon: FileSearch,
    title: "Past papers, read and matched",
    line: "Upload previous years and see what keeps coming up.",
    status: "working",
    detail: [
      "Questions extracted and matched to syllabus topics",
      "Trends across years, by topic",
      "Unmatched questions are reported, not quietly dropped",
    ],
  },
  {
    key: "revision",
    icon: Layers,
    title: "Flashcards that know when to come back",
    line: "Spaced repetition, plus a catch-up plan if you missed class.",
    status: "working",
    detail: [
      "Cards generated from the approved notes",
      "Scheduled by how well you answered last time",
      "Tell it the days you were absent and it builds the catch-up",
    ],
  },
];

export function WhatElse() {
  const [open, setOpen] = useState("pptx");

  return (
    <div className="else-grid">
      {FEATURES.map((f) => {
        const isOpen = open === f.key;
        return (
          <div key={f.key} className={`else-card ${isOpen ? "is-open" : ""}`}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? "" : f.key)}
            >
              <f.icon size={20} aria-hidden className="text-signal" />
              <span>
                <strong>{f.title}</strong>
                <small>{f.line}</small>
              </span>
              <span aria-hidden className="else-plus">
                {isOpen ? "–" : "+"}
              </span>
            </button>

            {isOpen && (
              <div className="else-detail">
                <ul>
                  {f.detail.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                <StatusToken status={f.status} label={f.statusLabel} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
