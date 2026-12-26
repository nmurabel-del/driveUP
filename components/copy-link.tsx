"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyLink() {
  const [ok, setOk] = useState<boolean | null>(null);
  return (
    <button type="button" className="btn btn-sm btn-line" onClick={async () => {
      try { await navigator.clipboard.writeText(location.origin + location.pathname); setOk(true); setTimeout(() => setOk(null), 2500); } catch { setOk(false); }
    }}>
      {ok ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
      <span aria-live="polite">{ok ? "Lien copié" : ok === false ? "Copiez l’adresse de la page" : "Copier le lien"}</span>
    </button>
  );
}
