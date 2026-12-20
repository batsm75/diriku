import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Diriku — Kenali dirimu, nyalakan lagi semangat berubah";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "row",
          background: "linear-gradient(135deg, #0a1a14 0%, #0e241c 60%, #123025 100%)",
          fontFamily: "sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* glow */}
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -160,
            width: 620,
            height: 620,
            borderRadius: 999,
            background:
              "radial-gradient(circle, rgba(46,110,87,0.55) 0%, rgba(46,110,87,0) 70%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 90,
            bottom: -80,
            width: 380,
            height: 380,
            borderRadius: 999,
            background:
              "radial-gradient(circle, rgba(233,162,59,0.28) 0%, rgba(233,162,59,0) 70%)",
            display: "flex",
          }}
        />

        {/* kiri: teks */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            paddingLeft: 84,
            paddingRight: 40,
            zIndex: 1,
            flex: 1,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <div
              style={{
                width: 74,
                height: 74,
                borderRadius: 22,
                background: "linear-gradient(135deg, #2E6E57, #12352B)",
                border: "2px solid rgba(255,255,255,0.25)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#B9DCC9",
                fontSize: 40,
              }}
            >
              ✿
            </div>
            <div style={{ display: "flex", color: "#E9F2EC", fontSize: 62, letterSpacing: -2 }}>
              Diriku
            </div>
          </div>

          <div
            style={{
              display: "flex",
              color: "#E9F2EC",
              fontSize: 54,
              marginTop: 36,
              lineHeight: 1.15,
              letterSpacing: -1.5,
              fontWeight: 600,
            }}
          >
            Niat besar sering padam di tengah jalan.
          </div>
          <div
            style={{
              display: "flex",
              color: "#B9DCC9",
              fontSize: 54,
              marginTop: 8,
              lineHeight: 1.15,
              letterSpacing: -1.5,
              fontWeight: 600,
            }}
          >
            Diriku nyalakan lagi — lewat langkah kecil.
          </div>

          <div
            style={{
              display: "flex",
              color: "#9DB8AB",
              fontSize: 30,
              marginTop: 30,
              lineHeight: 1.4,
            }}
          >
            Asesmen pengenalan diri · Jadwal harian AI · Kebiasaan versi 2 menit
          </div>

          <div style={{ display: "flex", gap: 16, marginTop: 40 }}>
            {["Bukan diagnosis", "Privat & terenkripsi", "Gratis · PWA"].map((t) => (
              <div
                key={t}
                style={{
                  display: "flex",
                  padding: "10px 24px",
                  borderRadius: 999,
                  border: "1.5px solid rgba(255,255,255,0.22)",
                  background: "rgba(255,255,255,0.06)",
                  color: "#E9F2EC",
                  fontSize: 24,
                }}
              >
                {t}
              </div>
            ))}
          </div>
        </div>

        {/* kanan: orb bernapas */}
        <div
          style={{
            width: 400,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1,
          }}
        >
          <div
            style={{
              width: 300,
              height: 300,
              borderRadius: 999,
              border: "3px solid rgba(185,220,201,0.45)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 220,
                height: 220,
                borderRadius: 999,
                background:
                  "radial-gradient(circle at 35% 30%, rgba(185,220,201,0.75), rgba(46,110,87,0.5) 60%, rgba(46,110,87,0.15))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#0A1A14",
                fontSize: 46,
                fontWeight: 700,
              }}
            >
              2 mnt
            </div>
          </div>
        </div>
      </div>
    ),
    { width: size.width, height: size.height }
  );
}
