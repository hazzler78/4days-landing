import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { NewsletterForm } from "@/components/sections/newsletter-form";
import { PageAiActions } from "@/components/page-ai-actions";
import {
  newsletterConsent,
  newsletterName,
  newsletterPath,
  newsletterPromise,
  newsletterSlogan,
} from "@/content/newsletter";
import { siteConfig } from "@/lib/site";

const title = `Nyhetsbrevet ${newsletterName}`;
const description = newsletterPromise;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: newsletterPath },
  openGraph: {
    type: "website",
    locale: "sv_SE",
    siteName: siteConfig.brand,
    title: `${title} | 4days.ai`,
    description,
    url: `${siteConfig.url}${newsletterPath}`,
  },
};

export default function NewsletterPage() {
  return (
    <>
      <Header />
      <main className="bg-white pt-24">
        <section className="border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white">
          <div className="mx-auto max-w-xl px-4 py-16 sm:px-6 sm:py-20">
            <p className="text-sm font-semibold text-accent">Ett mejl i veckan</p>
            <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-brand sm:text-4xl">
              {title}
            </h1>
            <PageAiActions mdPath="/nyhetsbrev.md" className="mt-4" />
            <p className="mt-5 text-lg leading-relaxed text-slate-600">
              {newsletterPromise}
            </p>
            <p className="mt-4 text-sm text-slate-500">
              4days.ai · {newsletterSlogan} Du bekräftar anmälan via mejlet.
              Avanmäl när du vill.
            </p>
            <NewsletterForm
              className="mt-10"
              source="nyhetsbrev"
              idPrefix="nyhetsbrev"
              showCompanyRole
              consentLead={newsletterConsent}
              submitLabel="Prenumerera på En dag mer"
              analyticsPlacement="nyhetsbrev"
            />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
