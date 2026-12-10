/** Sdílená kresba ikonky appky (barevná dlaždice + minimalistický doklad jako obrys) pro favicon, apple-icon i manifest. */
export function AppIconMark({ size }: { size: number }) {
  const pageW = size * 0.42;
  const pageH = size * 0.54;
  const barW = pageW * 0.56;
  const stroke = Math.max(1, size * 0.045);

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.22,
        background: "linear-gradient(135deg, #6a4e97 0%, #cf5fa8 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: pageW,
          height: pageH,
          border: `${stroke}px solid #ffffff`,
          borderRadius: size * 0.035,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: pageH * 0.14,
        }}
      >
        <div style={{ width: barW, height: stroke, background: "#ffffff", borderRadius: stroke }} />
        <div style={{ width: barW, height: stroke, background: "#ffffff", borderRadius: stroke }} />
        <div style={{ width: barW * 0.6, height: stroke, background: "#ffffff", borderRadius: stroke }} />
      </div>
    </div>
  );
}
