import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { EnDagMerForm } from "@/components/sections/en-dag-mer-form";
import { siteConfig } from "@/lib/site";

const title = "Publiceringslistan";
const description =
  "En sida att bocka av för webb, nyhetsbrev, LinkedIn, kundmejl, offerter och chattbot. Markera vad som får göras med superintelligens (SI).";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/publiceringslistan" },
  openGraph: {
    type: "website",
    locale: "sv_SE",
    siteName: siteConfig.brand,
    title: `${title} | 4days.ai`,
    description,
    url: `${siteConfig.url}/publiceringslistan`,
  },
};

export default function PubliceringslistanPage() {
  return (
    <>
      <Header />
      <main className="bg-slate-50 pt-28 pb-16">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <p className="text-sm font-semibold text-accent">Checklista</p>
          <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-brand sm:text-4xl">
            Publiceringslistan
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            {description}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Det här är ett arbetsunderlag, inte juridisk rådgivning.
            Märkningsregler kan ändras, så kontrollera vad som gäller för er.
          </p>
          <p className="mt-3 text-sm text-slate-500">
            4days.ai · {siteConfig.slogan}
          </p>
          <div className="mt-8">
            <EnDagMerForm
              source="publiceringslista"
              tags="publiceringslista"
              idPrefix="publiceringslista"
              submitLabel="Skicka mig Publiceringslistan"
              consentLead="Skicka mig Publiceringslistan och nyhetsbrevet En dag mer, ett mejl i veckan. Avanmäl när du vill."
              successNote="Bekräfta via mejlet vi skickar. Publiceringslistan kan du ladda ner här."
              downloadHref="/downloads/publiceringslistan.pdf"
              downloadLabel="Ladda ner Publiceringslistan (PDF)"
            />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
