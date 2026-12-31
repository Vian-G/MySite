/** One result, set large. */
export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <dl className="site-stat">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </dl>
  );
}
