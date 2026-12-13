import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { EnDagMerForm } from "@/components/sections/en-dag-mer-form";
import { siteConfig } from "@/lib/site";

const title = "Nyhetsbrevet En dag mer";
const description =
  "Ett mejl i veckan: vad superintelligens (SI) betyder för er, och en sak att göra i veckan.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/nyhetsbrev" },
  openGraph: {
    type: "website",
    locale: "sv_SE",
    siteName: siteConfig.brand,
    title: `${title} | 4days.ai`,
    description,
    url: `${siteConfig.url}/nyhetsbrev`,
  },
};

export default function NyhetsbrevPage() {
  return (
    <>
      <Header />
      <main className="bg-slate-50 pt-28 pb-16">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <p className="text-sm font-semibold text-accent">Nyhetsbrev</p>
          <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-brand sm:text-4xl">
            En dag mer
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            {description}
          </p>
          <p className="mt-3 text-sm text-slate-500">
            4days.ai · {siteConfig.slogan}
          </p>
          <div className="mt-8">
            <EnDagMerForm
              source="nyhetsbrev"
              tags="nyhetsbrev"
              idPrefix="nyhetsbrev"
              submitLabel="Prenumerera på En dag mer"
              consentLead="Ja, skicka mig nyhetsbrevet En dag mer, ett mejl i veckan. Avanmäl när du vill."
              successNote="Bekräfta via mejlet vi skickar. Sedan kommer nyhetsbrevet En dag mer, ett mejl i veckan."
            />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
