"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { GA_MEASUREMENT_ID } from "@/lib/ga";

const STORAGE_KEY = "4days_cookie_consent";

/**
 * Google Analytics 4 (gtag.js) för 4days.ai.
 * Laddas först när besökaren gett analytics-samtycke i cookie-bannern –
 * samma grind och samma localStorage-nyckel som AnalyticsGate använder
 * för Vercel Analytics.
 */
export function GoogleAnalytics() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const sync = () => {
      try {
        setEnabled(localStorage.getItem(STORAGE_KEY) === "analytics");
      } catch {
        setEnabled(false);
      }
    };
    sync();
    window.addEventListener("4days:analytics-consent", sync);
    return () => window.removeEventListener("4days:analytics-consent", sync);
  }, []);

  if (!enabled) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}');
        `}
      </Script>
    </>
  );
}
