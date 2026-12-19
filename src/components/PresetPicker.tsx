import {
  CONFIDENCE_HINT,
  CONFIDENCE_LABEL,
  GROUPS,
  PRESETS,
} from "../sim/catalog";

interface Props {
  activeId: string;
  onSelect: (id: string) => void;
}

export default function PresetPicker({ activeId, onSelect }: Props) {
  return (
    <nav className="presets">
      <h2 className="presets__title">Systems</h2>
      {GROUPS.map((group) => (
        <section key={group} className="presets__group">
          <h3 className="presets__group-title">{group}</h3>
          {PRESETS.filter((p) => p.group === group).map((p) => (
            <button
              key={p.id}
              className={
                "presets__item" +
                (p.id === activeId ? " presets__item--active" : "")
              }
              onClick={() => onSelect(p.id)}
            >
              <span className="presets__name">
                {p.name}
                <span
                  className={`badge badge--${p.confidence}`}
                  title={CONFIDENCE_HINT[p.confidence]}
                >
                  {CONFIDENCE_LABEL[p.confidence]}
                </span>
              </span>
              <span className="presets__tagline">{p.tagline}</span>
            </button>
          ))}
        </section>
      ))}
    </nav>
  );
}
