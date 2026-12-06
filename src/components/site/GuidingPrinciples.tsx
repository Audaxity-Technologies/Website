export function GuidingPrinciples() {
  const principles = [
    {
      num: "01",
      title: "Understanding before automation",
      description:
        "Start with what was said, what it means in context, and what still needs a person’s judgement.",
    },
    {
      num: "02",
      title: "Make the record usable",
      description:
        "Connect notes, decisions and commitments so people can find and use them after the conversation ends.",
    },
    {
      num: "03",
      title: "Domains differ, the pattern doesn't",
      description:
        "A lecture needs course context. A team conversation needs decisions and owners. The tools should reflect the work people are doing.",
    },
    {
      num: "04",
      title: "Support human judgement",
      description:
        "Prepare the useful next step, make the reason visible, and let a person decide what happens.",
    },
    {
      num: "05",
      title: "Start narrow, prove the pattern",
      description:
        "Higher education is the first focused setting for Minutes. Learn from that experience before extending it to other domains.",
    },
    {
      num: "06",
      title: "Correctness and trust come first",
      description:
        "Keep sources easy to check and describe development honestly, including the parts that still need to be built.",
    },
  ];

  return (
    <div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
      {principles.map((principle) => (
        <div key={principle.num} className="bg-background p-6 md:p-7">
          <h3 className="font-display text-xl font-medium mb-3 leading-snug">
            {principle.title}
          </h3>
          <p className="text-base text-muted-foreground leading-relaxed">
            {principle.description}
          </p>
        </div>
      ))}
    </div>
  );
}
