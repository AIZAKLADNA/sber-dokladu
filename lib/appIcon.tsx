/** Sdílená kresba ikonky appky (duhově pastelové pozadí + doklad uprostřed) pro favicon, apple-icon i manifest. */
export function AppIconMark({ size }: { size: number }) {
  const pageW = size * 0.5;
  const pageH = size * 0.64;
  const barW = pageW * 0.64;
  const ink = "#3a2a4d";

  return (
    <div
      style={{
        width: size,
        height: size,
        background: "linear-gradient(135deg, #6a4e97 0%, #cf5fa8 55%, #efb787 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: pageW,
          height: pageH,
          background: "#ffffff",
          border: `${Math.max(1, size * 0.012)}px solid rgba(58,42,77,0.18)`,
          borderRadius: size * 0.045,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: 0,
            height: 0,
            borderStyle: "solid",
            borderWidth: `0 ${pageW * 0.22}px ${pageW * 0.22}px 0`,
            borderColor: "transparent #e6d7f3 transparent transparent",
          }}
        />
        <div style={{ width: barW, height: pageH * 0.07, background: ink, borderRadius: 2, marginBottom: pageH * 0.09 }} />
        <div style={{ width: barW, height: pageH * 0.07, background: ink, borderRadius: 2, marginBottom: pageH * 0.09 }} />
        <div style={{ width: barW * 0.6, height: pageH * 0.07, background: ink, borderRadius: 2 }} />
      </div>
    </div>
  );
}
