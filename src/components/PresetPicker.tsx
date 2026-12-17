import { PRESETS } from "../sim/catalog";

interface Props {
  activeId: string;
  onSelect: (id: string) => void;
}

export default function PresetPicker({ activeId, onSelect }: Props) {
  return (
    <nav className="presets">
      <h2 className="presets__title">Systems</h2>
      {PRESETS.map((p) => (
        <button
          key={p.id}
          className={
            "presets__item" +
            (p.id === activeId ? " presets__item--active" : "")
          }
          onClick={() => onSelect(p.id)}
        >
          <span className="presets__name">{p.name}</span>
          <span className="presets__tagline">{p.tagline}</span>
        </button>
      ))}
    </nav>
  );
}
