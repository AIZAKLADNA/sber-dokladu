/** Sdílená kresba ikonky appky (fialové pozadí + bílý doklad) pro favicon, apple-icon i manifest. */
export function AppIconMark({ size }: { size: number }) {
  const pageW = size * 0.5;
  const pageH = size * 0.64;
  const barW = pageW * 0.64;

  return (
    <div
      style={{
        width: size,
        height: size,
        background: "#6a4e97",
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
            borderColor: "transparent #d8cdea transparent transparent",
          }}
        />
        <div style={{ width: barW, height: pageH * 0.07, background: "#6a4e97", borderRadius: 2, marginBottom: pageH * 0.09 }} />
        <div style={{ width: barW, height: pageH * 0.07, background: "#6a4e97", borderRadius: 2, marginBottom: pageH * 0.09 }} />
        <div style={{ width: barW * 0.6, height: pageH * 0.07, background: "#6a4e97", borderRadius: 2 }} />
      </div>
    </div>
  );
}
