"use client";

export function MonthNav({
  label,
  onPrev,
  onNext,
  prevDisabled,
  nextDisabled,
  actions,
}: {
  label: string;
  onPrev: () => void;
  onNext: () => void;
  prevDisabled: boolean;
  nextDisabled: boolean;
  actions?: React.ReactNode;
}) {
  return (
    <div className="month-nav">
      <div className="month-switch">
        <button className="month-nav-btn" onClick={onPrev} disabled={prevDisabled}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <span className="month-nav-label">{label}</span>
        <button className="month-nav-btn" onClick={onNext} disabled={nextDisabled}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
      {actions && <div className="month-actions">{actions}</div>}
    </div>
  );
}
