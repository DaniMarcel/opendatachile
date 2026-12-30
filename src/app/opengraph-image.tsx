import { ImageResponse } from "next/og";

export const alt = "OpenDataChile — Portal Maestro de Datos Abiertos de Chile";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FAF9F6",
          color: "#0F2537",
          padding: "56px 64px",
          borderTop: "14px solid #0F2537",
          borderBottom: "10px solid #C84B31",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <div
              style={{
                width: "54px",
                height: "54px",
                backgroundColor: "#0F2537",
                color: "#FAF9F6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "26px",
                fontWeight: 700,
                borderRadius: "6px",
              }}
            >
              OD
            </div>
            <div style={{ fontSize: "30px", fontWeight: 700, color: "#0F2537" }}>
              OpenDataChile
            </div>
          </div>

          <div
            style={{
              fontSize: "18px",
              fontFamily: "sans-serif",
              color: "#C84B31",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Portal Maestro · Datos Abiertos
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "58px", fontWeight: 700, lineHeight: 1.12, color: "#0F2537" }}>
            16 Regiones, 346 Comunas y Red de Salud Pública de Chile
          </div>
          <div
            style={{
              fontSize: "26px",
              fontFamily: "sans-serif",
              color: "#334155",
              lineHeight: 1.4,
            }}
          >
            Urgencias MINSAL DEIS · Catálogo datos.gob.cl · Indicadores y Portales Cívicos
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #E2DDD5",
            paddingTop: "22px",
            fontFamily: "sans-serif",
            fontSize: "20px",
            color: "#475569",
          }}
        >
          <span>5.449 centros vigentes · 784 urgencias · 3.182+ datasets</span>
          <span style={{ color: "#0F2537", fontWeight: 700 }}>opendatachile</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
