/** A short ordered path from input to output. */
export function Steps({ label, steps }: { label: string; steps: readonly { title: string; text: string }[] }) {
  return (
    <ol className="case-steps" aria-label={label}>
      {steps.map(({ title, text }) => (
        <li key={title}>
          <strong>{title}</strong>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  );
}
