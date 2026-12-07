export default function BankaPage() {
  return (
    <>
      <h1 className="big-title">Banka</h1>
      <div className="card stub-card">
        <span className="ic-wrap">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 10l9-6 9 6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 10v9M19 10v9" strokeLinecap="round" />
            <path d="M3 19h18" strokeLinecap="round" />
          </svg>
        </span>
        <h3 style={{ margin: 0 }}>Bankovní výpisy</h3>
        <p>Sem přijde nahrávání výpisu z účtu a párování plateb s fakturami. Ještě se domlouvá přesná podoba.</p>
      </div>
    </>
  );
}
