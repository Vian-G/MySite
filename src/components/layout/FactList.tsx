interface FactListProps {
  items: readonly { label: string; value: string }[];
}

export function FactList({ items }: FactListProps) {
  return (
    <dl className="site-facts">
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
