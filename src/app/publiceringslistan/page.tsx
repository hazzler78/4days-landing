import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import {
  NewsletterForm,
  PublicationListDownload,
} from "@/components/sections/newsletter-form";
import { PageAiActions } from "@/components/page-ai-actions";
import {
  newsletterSlogan,
  publicationListConsent,
  publicationListPath,
  publicationListPdfPath,
} from "@/content/newsletter";
import { siteConfig } from "@/lib/site";

const title = "Publiceringslistan";
const description =
  "En sida för svenska kunskapsbolag: vad ni publicerar, vad som får vara skrivet eller skapat med superintelligens (SI), och tre frågor innan det går ut.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: publicationListPath },
  openGraph: {
    type: "website",
    locale: "sv_SE",
    siteName: siteConfig.brand,
    title: `${title} | 4days.ai`,
    description,
    url: `${siteConfig.url}${publicationListPath}`,
  },
};

export default function PublicationListPage() {
  return (
    <>
      <Header />
      <main className="bg-white pt-24">
        <section className="border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white">
          <div className="mx-auto max-w-xl px-4 py-16 sm:px-6 sm:py-20">
            <p className="text-sm font-semibold text-accent">
              Från nyhetsbrevet En dag mer, nr 5
            </p>
            <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-brand sm:text-4xl">
              {title}
            </h1>
            <PageAiActions mdPath="/publiceringslistan.md" className="mt-4" />
            <p className="mt-5 text-lg leading-relaxed text-slate-600">
              {description}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-500">
              Anmäl dig så får du checklistan och nyhetsbrevet En dag mer, ett
              mejl i veckan. Du bekräftar via mejlet. Avanmäl när du vill.
            </p>
            <p className="mt-3 text-sm text-slate-500">
              4days.ai · {newsletterSlogan}
            </p>
            <p className="mt-6">
              <PublicationListDownload />
            </p>
            <NewsletterForm
              className="mt-10"
              source="publiceringslista"
              idPrefix="publiceringslista"
              showCompanyRole
              consentLead={publicationListConsent}
              submitLabel="Skicka Publiceringslistan"
              downloadHref={publicationListPdfPath}
              analyticsPlacement="publiceringslista"
            />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
