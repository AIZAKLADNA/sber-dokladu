"use client";

export function FilterChips({
  options,
  active,
  onChange,
}: {
  options: { value: string; label: string }[];
  active: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex gap-1.5 overflow-x-auto">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`chip ${active === opt.value ? "active" : ""}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
