"use client";

import { FormEvent, useId, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  newsletterConfirmNote,
  personalizationNote,
  publicationListPdfPath,
} from "@/content/newsletter";
import { plausibleEvents, trackPlausible } from "@/lib/plausible";
import { cn } from "@/lib/utils";
import { trackNewsletterSignup } from "@/lib/vercelEvents";

type FormState = {
  firstName: string;
  email: string;
  company: string;
  role: string;
  consent: boolean;
};

const initialState: FormState = {
  firstName: "",
  email: "",
  company: "",
  role: "",
  consent: false,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = Partial<Record<"firstName" | "email" | "consent", string>>;

export type NewsletterFormProps = {
  source: "nyhetsbrev" | "publiceringslista";
  consentLead: string;
  submitLabel: string;
  idPrefix?: string;
  className?: string;
  /** Article footers skip company and role. The full pages ask, and allow both to be empty. */
  showCompanyRole?: boolean;
  /** Shown again on the success state, next to the confirm-your-email note. */
  downloadHref?: string;
  downloadLabel?: string;
  analyticsPlacement?: string;
};

export function NewsletterForm({
  source,
  consentLead,
  submitLabel,
  idPrefix,
  className,
  showCompanyRole = false,
  downloadHref,
  downloadLabel = "Ladda ner Publiceringslistan (PDF)",
  analyticsPlacement = source,
}: NewsletterFormProps) {
  const reactId = useId().replace(/:/g, "");
  const prefix = idPrefix || `brev-${reactId}`;
  const [form, setForm] = useState<FormState>(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FieldErrors = {};
    if (!form.firstName.trim()) nextErrors.firstName = "Ange ditt förnamn.";
    const email = form.email.trim();
    if (!email) nextErrors.email = "Ange din e-postadress.";
    else if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = "Ange en giltig e-postadress.";
    }
    if (!form.consent) nextErrors.consent = "Kryssa i rutan för att godkänna.";
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setError(null);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: form.firstName,
          email: form.email,
          company: form.company,
          role: form.role,
          consent: form.consent,
          source,
          tags: source,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Kunde inte skicka formuläret.");
      }

      trackNewsletterSignup(analyticsPlacement);
      trackPlausible(plausibleEvents.leadSubmit, {
        source,
        path:
          typeof window !== "undefined" ? window.location.pathname : source,
      });
      setSubmitted(true);
      setForm(initialState);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ett fel uppstod. Försök igen om en stund."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card
      className={cn(
        "border-accent/20 shadow-[var(--shadow-premium)]",
        className
      )}
    >
      <CardContent className="p-6 sm:p-8">
        {submitted ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-accent" />
            <h3 className="mt-4 text-xl font-semibold text-brand">
              Tack – kolla din inkorg
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {newsletterConfirmNote}
            </p>
            {downloadHref ? (
              <p className="mt-4">
                <a
                  href={downloadHref}
                  className="font-medium text-accent-dim underline-offset-2 hover:underline"
                  download
                >
                  {downloadLabel}
                </a>
              </p>
            ) : null}
            <Button
              className="mt-6"
              variant="outline"
              onClick={() => setSubmitted(false)}
            >
              Skicka igen
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`${prefix}-firstName`}>
                  Förnamn <span className="text-red-500">*</span>
                </Label>
                <Input
                  id={`${prefix}-firstName`}
                  required
                  autoComplete="given-name"
                  aria-invalid={Boolean(fieldErrors.firstName)}
                  aria-describedby={
                    fieldErrors.firstName
                      ? `${prefix}-firstName-error`
                      : undefined
                  }
                  value={form.firstName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, firstName: e.target.value }))
                  }
                  placeholder="Förnamn"
                />
                {fieldErrors.firstName ? (
                  <p
                    id={`${prefix}-firstName-error`}
                    role="alert"
                    className="text-sm text-red-700"
                  >
                    {fieldErrors.firstName}
                  </p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${prefix}-email`}>
                  E-post <span className="text-red-500">*</span>
                </Label>
                <Input
                  id={`${prefix}-email`}
                  type="email"
                  required
                  autoComplete="email"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? `${prefix}-email-error` : undefined
                  }
                  value={form.email}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="namn@foretag.se"
                />
                {fieldErrors.email ? (
                  <p
                    id={`${prefix}-email-error`}
                    role="alert"
                    className="text-sm text-red-700"
                  >
                    {fieldErrors.email}
                  </p>
                ) : null}
              </div>
            </div>

            {showCompanyRole ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor={`${prefix}-company`}>
                    Företag{" "}
                    <span className="font-normal text-slate-500">
                      (valfritt)
                    </span>
                  </Label>
                  <Input
                    id={`${prefix}-company`}
                    autoComplete="organization"
                    value={form.company}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, company: e.target.value }))
                    }
                    placeholder="Företagsnamn"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`${prefix}-role`}>
                    Roll{" "}
                    <span className="font-normal text-slate-500">
                      (valfritt)
                    </span>
                  </Label>
                  <Input
                    id={`${prefix}-role`}
                    autoComplete="organization-title"
                    value={form.role}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, role: e.target.value }))
                    }
                    placeholder="VD, HR, CTO..."
                  />
                </div>
                <p className="text-xs text-slate-500 sm:col-span-2">
                  {personalizationNote}
                </p>
              </div>
            ) : null}

            <label className="flex items-start gap-3 text-xs leading-relaxed text-slate-600">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-accent focus:ring-accent"
                checked={form.consent}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, consent: e.target.checked }))
                }
                required
                aria-invalid={Boolean(fieldErrors.consent)}
                aria-describedby={
                  fieldErrors.consent ? `${prefix}-consent-error` : undefined
                }
              />
              <span>
                {consentLead} Läs mer i vår{" "}
                <Link
                  href="/integritetspolicy"
                  className="font-medium text-accent-dim underline-offset-2 hover:underline"
                >
                  integritetspolicy
                </Link>
                .
              </span>
            </label>
            {fieldErrors.consent ? (
              <p
                id={`${prefix}-consent-error`}
                role="alert"
                className="text-sm text-red-700"
              >
                {fieldErrors.consent}
              </p>
            ) : null}

            {error ? (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              size="xl"
              className="w-full"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Skickar...
                </>
              ) : (
                submitLabel
              )}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export function PublicationListDownload({
  className,
}: {
  className?: string;
}) {
  return (
    <a
      href={publicationListPdfPath}
      className={cn(
        "font-medium text-accent-dim underline-offset-2 hover:underline",
        className
      )}
      download
    >
      Ladda ner Publiceringslistan (PDF)
    </a>
  );
}
