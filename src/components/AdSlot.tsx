"use client";

import { useEffect } from "react";
import styles from "./AdSlot.module.css";

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

export type AdPlacement = "below-answer" | "in-content" | "pre-footer" | "sidebar";

interface AdSlotProps {
  placement: AdPlacement;
  slotId?: string;
}

const ADSENSE_ID = (process.env.NEXT_PUBLIC_ADSENSE_ID || "").trim();

const PLACEMENT_CLASS: Record<AdPlacement, string> = {
  "below-answer": styles.belowAnswer,
  "in-content": styles.inContent,
  "pre-footer": styles.preFooter,
  sidebar: styles.sidebar,
};

/**
 * CLS=0 AdSense slot:
 * - Si NEXT_PUBLIC_ADSENSE_ID no está configurado, retorna null (cero scripts y cero espacio vacío).
 * - Si está configurado (ca-pub-...), reserva altura estricta con etiqueta "Publicidad".
 */
export function AdSlot({ placement, slotId = "auto" }: AdSlotProps) {
  const isEnabled = /^ca-pub-\d{10,20}$/.test(ADSENSE_ID);

  useEffect(() => {
    if (!isEnabled) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script puede tardar o estar bloqueado por extensiones del usuario
    }
  }, [isEnabled]);

  if (!isEnabled) {
    return null;
  }

  return (
    <aside
      aria-label="Publicidad"
      className={`${styles.slot} ${PLACEMENT_CLASS[placement]}`}
    >
      <span className={styles.label}>Publicidad</span>
      <ins
        className="adsbygoogle"
        style={{ display: "block", width: "100%" }}
        data-ad-client={ADSENSE_ID}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
