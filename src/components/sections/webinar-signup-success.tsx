"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { webinarSignupFollowUp } from "@/content/webinar";

export function WebinarSignupSuccess({
  successNote,
  onReset,
}: {
  successNote: string;
  onReset: () => void;
}) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const followUp = webinarSignupFollowUp(now);

  return (
    <div className="py-6 text-center">
      <CheckCircle2 className="mx-auto h-12 w-12 text-accent" />
      <h3 className="mt-4 text-xl font-semibold text-brand">
        Tack – kolla din inkorg!
      </h3>
      <p className="mt-2 text-sm text-slate-600 leading-relaxed">{successNote}</p>

      {followUp.showZoom ? (
        <div className="mt-6">
          <Button asChild>
            <a href={followUp.zoomUrl} target="_blank" rel="noopener noreferrer">
              Gå med i webbinaret
              <span className="sr-only"> (öppnas i ny flik)</span>
            </a>
          </Button>
        </div>
      ) : (
        <div className="mt-6 space-y-3 text-sm text-slate-700">
          {followUp.whenLabel ? (
            <>
              <p className="font-medium text-brand">{followUp.whenLabel}</p>
              <p>Svensk tid (Europe/Stockholm).</p>
              <p>
                <a
                  href={followUp.icsPath}
                  className="font-medium text-accent-dim underline-offset-2 hover:underline"
                >
                  {followUp.calendarLabel}
                </a>
              </p>
            </>
          ) : null}
          <p>{followUp.emailNote}</p>
        </div>
      )}

      <Button className="mt-6" variant="outline" onClick={onReset}>
        Skicka igen
      </Button>
    </div>
  );
}
