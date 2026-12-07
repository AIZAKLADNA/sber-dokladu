export default function NastaveniPage() {
  return (
    <>
      <h1 className="big-title">Nastavení</h1>
      <div className="card stub-card">
        <span className="ic-wrap">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 13.5a7.9 7.9 0 000-3l2-1.3-2-3.4-2.3.8a8 8 0 00-2.6-1.5L14 2.5h-4l-.5 2.6a8 8 0 00-2.6 1.5l-2.3-.8-2 3.4 2 1.3a7.9 7.9 0 000 3l-2 1.3 2 3.4 2.3-.8a8 8 0 002.6 1.5l.5 2.6h4l.5-2.6a8 8 0 002.6-1.5l2.3.8 2-3.4z" strokeLinejoin="round" />
          </svg>
        </span>
        <h3 style={{ margin: 0 }}>Nastavení</h3>
        <p>Skupiny dodavatelů/středisek a propojení bankovního výpisu — doladíme, až budou jasné detaily.</p>
      </div>
    </>
  );
}
