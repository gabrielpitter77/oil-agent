"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

type ReportSummary = {
  id: string; createdAt: string; filename: string;
  equipamento: string; unidade: string | null;
  dataAmostra: string | null; statusGeral: string; resumo: string;
};

const statusColor: Record<string, string> = { normal: "var(--green)", atencao: "var(--yellow)", critico: "var(--red)" };
const statusLabel: Record<string, string> = { normal: "✅ Normal", atencao: "⚠️ Atenção", critico: "🔴 Crítico" };

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/reports?page=${page}`)
      .then(r => r.json())
      .then(d => { setReports(d.reports); setPages(d.pages); setLoading(false); });
  }, [page]);

  return (
    <>
      <header style={{ background: "linear-gradient(135deg,var(--card),#0d1117)", borderBottom: "1px solid var(--border)", padding: "20px 32px", display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg,var(--accent),var(--accent2))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🛢️</div>
        <div>
          <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 22, fontWeight: 900, letterSpacing: 2 }}>HISTÓRICO DE LAUDOS</div>
          <div style={{ color: "var(--muted)", fontSize: 10, letterSpacing: 1 }}>ANÁLISES SALVAS</div>
        </div>
        <Link href="/" style={{ marginLeft: "auto", background: "transparent", border: "1px solid var(--border)", borderRadius: 8, color: "var(--muted)", padding: "8px 18px", textDecoration: "none", fontSize: 12 }}>
          ↩ Voltar
        </Link>
      </header>

      <main style={{ maxWidth: 820, margin: "0 auto", padding: "32px 20px" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "var(--muted)" }}>Carregando...</div>
        ) : reports.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
            <div style={{ color: "var(--muted)" }}>Nenhum laudo analisado ainda.</div>
            <Link href="/" style={{ display: "inline-block", marginTop: 16, color: "var(--accent)", textDecoration: "none" }}>Analisar primeiro laudo →</Link>
          </div>
        ) : (
          <>
            {reports.map(r => (
              <Link key={r.id} href={`/reports/${r.id}`} style={{ display: "block", textDecoration: "none", marginBottom: 12 }}>
                <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderLeft: `3px solid ${statusColor[r.statusGeral] || "var(--muted)"}`, borderRadius: 12, padding: "16px 20px", transition: "border-color 0.2s", cursor: "pointer" }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = "var(--accent)")}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--border)")}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4, color: "var(--text)" }}>{r.equipamento}</div>
                      <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 6 }}>
                        {r.unidade && <span>{r.unidade} · </span>}
                        {r.dataAmostra && <span>📅 {r.dataAmostra} · </span>}
                        <span>📄 {r.filename}</span>
                      </div>
                      <div style={{ color: "var(--muted)", fontSize: 12, lineHeight: 1.5 }}>{r.resumo.slice(0, 140)}...</div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, flexShrink: 0 }}>
                      <span style={{ color: statusColor[r.statusGeral], fontWeight: 700, fontSize: 12 }}>{statusLabel[r.statusGeral]}</span>
                      <span style={{ color: "var(--muted)", fontSize: 11 }}>{new Date(r.createdAt).toLocaleDateString("pt-BR")}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}

            {pages > 1 && (
              <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 24 }}>
                {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)} style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid var(--border)", background: page === p ? "var(--accent)" : "transparent", color: page === p ? "#fff" : "var(--muted)", cursor: "pointer", fontFamily: "inherit", fontSize: 12 }}>{p}</button>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
