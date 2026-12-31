import type { ModelPart } from '@/config/model-parts';
import './PartList.css';

interface PartListProps {
  label: string;
  parts: readonly ModelPart[];
  selected?: string;
  /** Without this the list is plain text, for figures that cannot respond. */
  onSelect?: (id: string) => void;
}

/** Numbered notes that match the callouts on a figure. */
export function PartList({ label, parts, selected, onSelect }: PartListProps) {
  return (
    <ol className="part-list" aria-label={label}>
      {parts.map(({ id, name, note }, index) => {
        const content = (
          <>
            <span className="part-number" aria-hidden="true">{index + 1}</span>
            <span><strong>{name}</strong> <span className="part-note">{note}</span></span>
          </>
        );
        return (
          <li key={id}>
            {onSelect
              ? <button type="button" aria-pressed={selected === id} onClick={() => onSelect(selected === id ? '' : id)}>{content}</button>
              : <div>{content}</div>}
          </li>
        );
      })}
    </ol>
  );
}
