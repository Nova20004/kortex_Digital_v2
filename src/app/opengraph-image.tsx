import { ImageResponse } from "next/og";
import { siteName } from "@/lib/site";

export const alt = "Kortex Digital : intégration Odoo ERP, automatisation n8n / Make et agents IA B2B";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const tags = [
  { label: "Odoo ERP", color: "#714B67" },
  { label: "n8n / Make", color: "#3B82F6" },
  { label: "Agents IA B2B", color: "#10B981" },
];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#FFFFFF",
          backgroundImage: "radial-gradient(circle, #E2E8F0 1.5px, transparent 1.5px)",
          backgroundSize: "28px 28px",
          color: "#0F172A",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 9999,
              background: "#714B67",
            }}
          />
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: -0.5 }}>{siteName}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 68, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>
            <span>Pilotez votre entreprise</span>
            <span style={{ display: "flex" }}>
              sur{" "}
              <span
                style={{
                  marginLeft: 18,
                  padding: "0 12px",
                  background: "#FDE68A",
                  borderRadius: 8,
                }}
              >
                pilote automatique
              </span>
            </span>
          </div>
          <div style={{ fontSize: 28, color: "#475569", maxWidth: 900 }}>
            Intégration Odoo ERP et automatisation des flux critiques, sans double saisie.
          </div>
        </div>

        <div style={{ display: "flex", gap: 14 }}>
          {tags.map((tag) => (
            <div
              key={tag.label}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px 22px",
                borderRadius: 9999,
                border: `2px solid ${tag.color}`,
                color: tag.color,
                background: "#FFFFFF",
                fontSize: 24,
                fontWeight: 600,
              }}
            >
              {tag.label}
            </div>
          ))}
        </div>

        <div
          style={{
            position: "absolute",
            right: 60,
            bottom: 40,
            fontSize: 120,
            fontWeight: 900,
            color: "#0F172A",
            opacity: 0.04,
            letterSpacing: -4,
          }}
        >
          KORTEX DIGITAL
        </div>
      </div>
    ),
    size,
  );
}
