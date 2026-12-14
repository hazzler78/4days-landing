"use client";

import { FormEvent, useId, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { hermesGuideMeta } from "@/content/hermes-guide";
import { plausibleEvents, trackPlausible } from "@/lib/plausible";
import {
  hasSignupErrors,
  validateSignup,
  type SignupErrors,
} from "@/lib/signup-validation";
import { cn } from "@/lib/utils";
import {
  trackHermesGuideSignup,
  trackWebinarSignup,
} from "@/lib/vercelEvents";
import { WebinarSignupSuccess } from "@/components/sections/webinar-signup-success";

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: string;
  consent: boolean;
  newsletter: boolean;
};

const initialState: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  company: "",
  role: "",
  consent: false,
  newsletter: false,
};

export type HermesGuideFormProps = {
  source?: string;
  tags?: string;
  idPrefix?: string;
  className?: string;
  submitLabel?: string;
  successCtaHref?: string;
  successCtaLabel?: string;
  /** Use a normal anchor (new tab) when the success link leaves the site. */
  successCtaExternal?: boolean;
  successNote?: string;
  analyticsPlacement?: string;
  /** Sent as MailerLite `employees`. Empty string omits the field. */
  employees?: string;
  /** Sentence before the privacy-policy link. */
  consentLead?: string;
  /** Webbinar signup leaves company optional. Other forms still require it. */
  companyRequired?: boolean;
  signupEvent?: "hermes" | "webinar";
  /**
   * Optional, unticked. Webbinar only: also join Nyhetsbrev.
   * The reminder itself never implies the newsletter.
   */
  showNewsletterOptIn?: boolean;
};

export function HermesGuideForm({
  source = hermesGuideMeta.source,
  tags = "hermes-start,ai-agenter,gratis-start,grok-default",
  idPrefix,
  className,
  submitLabel = "Skicka mig tips",
  successCtaHref = "/gratis-guide-hermes-agenter#starta",
  successCtaLabel = "Till Starta här",
  successCtaExternal = false,
  successNote = "Bekräfta e-posten (dubbel opt-in). Sen skickar vi korta tips — men du kan redan klicka Starta här och installera Hermes direkt.",
  analyticsPlacement = "hermes-guide-form",
  employees = "10–200",
  consentLead = "Jag vill ha korta tips om Hermes-start och AI-agenter för svenska bolag.",
  companyRequired = true,
  signupEvent = "hermes",
  showNewsletterOptIn = false,
}: HermesGuideFormProps) {
  const reactId = useId().replace(/:/g, "");
  const prefix = idPrefix || `hermes-${reactId}`;
  const [form, setForm] = useState<FormState>(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<SignupErrors>({});

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateSignup(form, { companyRequired });
    setFieldErrors(nextErrors);
    if (hasSignupErrors(nextErrors)) {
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
          last_name: form.lastName,
          email: form.email,
          company: form.company,
          role: form.role,
          ...(employees ? { employees } : {}),
          consent: form.consent,
          source,
          tags,
          ...(showNewsletterOptIn ? { newsletter: form.newsletter } : {}),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Kunde inte skicka formuläret.");
      }

      if (signupEvent === "webinar") trackWebinarSignup(analyticsPlacement);
      else trackHermesGuideSignup(analyticsPlacement);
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
          signupEvent === "webinar" ? (
            <WebinarSignupSuccess
              successNote={successNote}
              onReset={() => setSubmitted(false)}
            />
          ) : (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-accent" />
            <h3 className="mt-4 text-xl font-semibold text-brand">
              Tack – kolla din inkorg!
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {successNote}
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button asChild>
                {successCtaExternal ? (
                  <a
                    href={successCtaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {successCtaLabel}
                  </a>
                ) : (
                  <Link href={successCtaHref}>{successCtaLabel}</Link>
                )}
              </Button>
              <Button variant="outline" onClick={() => setSubmitted(false)}>
                Skicka igen
              </Button>
            </div>
          </div>
          )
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
                    fieldErrors.firstName ? `${prefix}-firstName-error` : undefined
                  }
                  value={form.firstName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, firstName: e.target.value }))
                  }
                  placeholder="Förnamn"
                />
                {fieldErrors.firstName ? (
                  <p id={`${prefix}-firstName-error`} role="alert" className="text-sm text-red-700">
                    {fieldErrors.firstName}
                  </p>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${prefix}-lastName`}>
                  Efternamn <span className="text-red-500">*</span>
                </Label>
                <Input
                  id={`${prefix}-lastName`}
                  required
                  autoComplete="family-name"
                  aria-invalid={Boolean(fieldErrors.lastName)}
                  aria-describedby={
                    fieldErrors.lastName ? `${prefix}-lastName-error` : undefined
                  }
                  value={form.lastName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, lastName: e.target.value }))
                  }
                  placeholder="Efternamn"
                />
                {fieldErrors.lastName ? (
                  <p id={`${prefix}-lastName-error`} role="alert" className="text-sm text-red-700">
                    {fieldErrors.lastName}
                  </p>
                ) : null}
              </div>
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
                <p id={`${prefix}-email-error`} role="alert" className="text-sm text-red-700">
                  {fieldErrors.email}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor={`${prefix}-company`}>
                Företag{" "}
                {companyRequired ? (
                  <span className="text-red-500">*</span>
                ) : (
                  <span className="font-normal text-slate-500">(valfritt)</span>
                )}
              </Label>
              <Input
                id={`${prefix}-company`}
                required={companyRequired}
                autoComplete="organization"
                aria-invalid={Boolean(fieldErrors.company)}
                aria-describedby={
                  fieldErrors.company ? `${prefix}-company-error` : undefined
                }
                value={form.company}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, company: e.target.value }))
                }
                placeholder="Företagsnamn"
              />
              {fieldErrors.company ? (
                <p id={`${prefix}-company-error`} role="alert" className="text-sm text-red-700">
                  {fieldErrors.company}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor={`${prefix}-role`}>Roll</Label>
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
              <p id={`${prefix}-consent-error`} role="alert" className="text-sm text-red-700">
                {fieldErrors.consent}
              </p>
            ) : null}

            {showNewsletterOptIn ? (
              <label className="flex items-start gap-3 text-xs leading-relaxed text-slate-600">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-accent focus:ring-accent"
                  checked={form.newsletter}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      newsletter: e.target.checked,
                    }))
                  }
                />
                <span>
                  Skicka mig också nyhetsbrevet En dag mer (ett mejl i veckan)
                </span>
              </label>
            ) : null}

            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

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
