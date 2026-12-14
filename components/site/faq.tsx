import JsonLd from "./json-ld";

export type Question = [question: string, answer: string];

/** Visible questions, plus the same ones as structured data so the two cannot drift apart. */
export default function Faq({ questions, id = "faq" }: { questions: Question[]; id?: string }) {
  return (
    <section id={id} className="section">
      <h2>Questions</h2>
      {questions.map(([question, answer]) => (
        <div key={question}>
          <h3>{question}</h3>
          <p>{answer}</p>
        </div>
      ))}
      <JsonLd
        data={{
          "@type": "FAQPage",
          mainEntity: questions.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
        }}
      />
    </section>
  );
}
