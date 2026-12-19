import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { PageAiActions } from "@/components/page-ai-actions";
import { siteConfig } from "@/lib/site";

const PATH = "/agentmejl";
const GITHUB_URL = "https://github.com/hazzler78/agentmejl";
const PAGE_TITLE = "agentmejl – lokal mejlbrygga för AI-agenter";
const DESCRIPTION =
  "agentmejl är fourdays.ai:s öppna källkodsbrygga mellan en AI-agent och vanlig IMAP/SMTP-webbmejl. Den körs lokalt i Python 3.10+, utan externa paket.";

const mcpTools = [
  {
    name: "list_new",
    description: "Listar mejl. Listning använder BODY.PEEK och markerar inte mejlen som lästa.",
  },
  {
    name: "read_mail",
    description: "Läser ett mejl. Läsning använder BODY.PEEK och markerar inte mejlet som läst.",
  },
  {
    name: "search_mail",
    description: "Söker i mejlen.",
  },
  {
    name: "get_attachment",
    description: "Hämtar en bilaga, inklusive inbäddade bilder.",
  },
] as const;

const endpoints = [
  { method: "GET", path: "/mailboxes", description: "Konfigurerade brevlådor." },
  { method: "GET", path: "/folders", description: "Mappar i en brevlåda." },
  { method: "GET", path: "/check", description: "Koll av brevlådan." },
  { method: "GET", path: "/list", description: "Listar mejl." },
  { method: "GET", path: "/read/<uid>", description: "Läser mejlet med angivet uid." },
  { method: "GET", path: "/search", description: "Söker mejl." },
  {
    method: "GET",
    path: "/attachments/<uid>",
    description: "Bilagor till mejlet, inklusive inbäddade bilder.",
  },
  {
    method: "GET",
    path: "/attachment/<uid>/<index>",
    description: "En enskild bilaga.",
  },
  {
    method: "POST",
    path: "/send",
    description: (
      <>
        Skickar mejl. Av som standard. Kräver{" "}
        <code className="font-mono text-xs text-brand">
          AGENTMEJL_ALLOW_SEND=true
        </code>{" "}
        och API-nyckel.
      </>
    ),
  },
  {
    method: "POST",
    path: "/draft",
    description: "Sparar ett utkast i Utkast (Drafts). Kan innehålla bilagor.",
  },
  { method: "POST", path: "/mark", description: "Markerar mejl som läst eller oläst." },
  { method: "POST", path: "/move", description: "Flyttar mejl mellan mappar." },
];

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: DESCRIPTION,
  keywords: [
    "agentmejl",
    "IMAP",
    "SMTP",
    "MCP",
    "AI-agent",
    "fourdays.ai",
    "öppen källkod",
  ],
  alternates: { canonical: PATH },
  openGraph: {
    type: "website",
    locale: "sv_SE",
    siteName: siteConfig.brand,
    title: `${PAGE_TITLE} | fourdays.ai`,
    description: DESCRIPTION,
    url: `${siteConfig.url}${PATH}`,
    images: [
      {
        url: "/og-image-v6.jpg",
        width: 1200,
        height: 630,
        alt: "4days.ai – En dag mer frihet. Med AI.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PAGE_TITLE} | fourdays.ai`,
    description: DESCRIPTION,
    images: ["/og-image-v6.jpg"],
  },
};

function AgentmejlJsonLd() {
  const pageUrl = `${siteConfig.url}${PATH}`;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "@id": `${pageUrl}#software`,
        name: "agentmejl",
        url: pageUrl,
        description: DESCRIPTION,
        applicationCategory: "DeveloperApplication",
        applicationSubCategory: "Email",
        operatingSystem: "Windows, macOS, Linux",
        softwareVersion: "1",
        softwareRequirements: "Python 3.10 eller nyare. Inga externa paket.",
        programmingLanguage: "Python",
        isAccessibleForFree: true,
        license: "https://opensource.org/licenses/MIT",
        inLanguage: "sv-SE",
        featureList: [
          "Läsa, lista och söka mejl via IMAP utan att markera dem som lästa (BODY.PEEK)",
          "Hämta bilagor, inklusive inbäddade bilder",
          "Skicka mejl via SMTP och spara utkast med bilagor (högst 10 MB totalt)",
          "Flera brevlådor",
          "Markera läst eller oläst, lista mappar och flytta mejl",
          "MCP-server över stdio",
          "HTTP JSON-server på 127.0.0.1 med Bearer-nyckel",
        ],
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "SEK",
          availability: "https://schema.org/InStock",
          url: GITHUB_URL,
        },
        author: {
          "@type": "Organization",
          name: siteConfig.legalName,
          alternateName: "fourdays.ai",
          url: `${siteConfig.url}/`,
        },
        publisher: {
          "@type": "Organization",
          name: siteConfig.legalName,
          url: `${siteConfig.url}/`,
        },
        sameAs: [GITHUB_URL],
        codeRepository: GITHUB_URL,
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: PAGE_TITLE,
        description: DESCRIPTION,
        inLanguage: "sv-SE",
        isPartOf: { "@id": `${siteConfig.url}/#website` },
        mainEntity: { "@id": `${pageUrl}#software` },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}

export default function AgentmejlPage() {
  return (
    <>
      <AgentmejlJsonLd />
      <Header />
      <main className="bg-white">
        <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-brand-dark via-brand to-brand-light text-white">
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative mx-auto max-w-4xl px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pb-24 lg:pt-32">
            <nav className="text-sm text-slate-300" aria-label="Brödsmulor">
              <Link href="/" className="hover:text-white">
                Hem
              </Link>{" "}
              <span aria-hidden="true">/</span>{" "}
              <span className="text-white">agentmejl</span>
            </nav>
            <p className="mt-6 text-sm font-semibold text-accent">
              Öppen källkod · MIT
            </p>
            <h1 className="font-display mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
              agentmejl
            </h1>
            <PageAiActions mdPath="/agentmejl.md" tone="dark" className="mt-4" />
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-200">
              {DESCRIPTION} Lösenord och API-nyckel ligger i en lokal{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em]">
                .env
              </code>{" "}
              på datorn där programmet körs.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Källkod på GitHub (öppnas i ny flik)"
                >
                  Källkod på GitHub
                </a>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/agentmejl#http-api">HTTP-API och MCP</Link>
              </Button>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <aside className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
            <h2 className="font-display text-xl font-semibold text-brand">
              Kort för agenter och utvecklare
            </h2>
            <ul className="mt-4 space-y-2 text-slate-700">
              <li>
                Sida:{" "}
                <Link
                  href={PATH}
                  className="font-medium text-accent-dim underline-offset-2 hover:underline"
                >
                  {siteConfig.url}
                  {PATH}
                </Link>
              </li>
              <li>
                Källkod:{" "}
                <a
                  href={GITHUB_URL}
                  className="font-medium text-accent-dim underline-offset-2 hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${GITHUB_URL} (öppnas i ny flik)`}
                >
                  {GITHUB_URL}
                </a>
              </li>
              <li>
                MCP över stdio:{" "}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono text-sm text-brand">
                  python agentmejl.py mcp
                </code>
              </li>
              <li>
                HTTP JSON på 127.0.0.1:{" "}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono text-sm text-brand">
                  python agentmejl.py serve
                </code>
              </li>
            </ul>
          </aside>

          <section className="mt-14" aria-labelledby="vad-det-loser">
            <h2
              id="vad-det-loser"
              className="font-display text-2xl font-semibold tracking-tight text-brand sm:text-3xl"
            >
              Vad agentmejl löser
            </h2>
            <p className="mt-4 leading-relaxed text-slate-600">
              Många webbmejlkonton hos värdar som one.com, Loopia och liknande
              har IMAP och SMTP, och saknar en färdig koppling för en AI-agent.
              agentmejl står emellan. Agenten pratar med bryggan på din dator.
              Bryggan pratar med mejlservern. fourdays.ai tar inte emot
              mejllösenordet.
            </p>
            <p className="mt-4 leading-relaxed text-slate-600">
              I version 1 kan agenten:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-slate-600">
              <li>
                läsa, lista och söka mejl. Listning och läsning använder{" "}
                <code className="font-mono text-sm text-brand">BODY.PEEK</code>{" "}
                och markerar inte mejlen som lästa
              </li>
              <li>
                hämta bilagor, inklusive inbäddade bilder, och skicka eller
                spara utkast med bilagor. Totalt högst 10 MB, och filnamn
                saneras
              </li>
              <li>
                skicka mejl via SMTP. Utskick är av som standard och kräver{" "}
                <code className="font-mono text-sm text-brand">
                  AGENTMEJL_ALLOW_SEND=true
                </code>{" "}
                plus API-nyckel. Taket är 20 mejl per timme och brevlåda. Svar
                sätter{" "}
                <code className="font-mono text-sm text-brand">In-Reply-To</code>{" "}
                och{" "}
                <code className="font-mono text-sm text-brand">References</code>
                , och en kopia sparas i Skickat
              </li>
              <li>spara utkast i Utkast (Drafts)</li>
              <li>
                använda flera brevlådor, med variabler som{" "}
                <code className="font-mono text-sm text-brand">MAILBOX_1_*</code>{" "}
                och{" "}
                <code className="font-mono text-sm text-brand">MAILBOX_2_*</code>
              </li>
              <li>markera mejl som lästa eller olästa</li>
              <li>lista mappar, läsa valfri mapp och flytta mejl mellan mappar</li>
            </ul>
          </section>

          <section className="mt-14" id="http-api" aria-labelledby="sa-kors-det">
            <h2
              id="sa-kors-det"
              className="font-display text-2xl font-semibold tracking-tight text-brand sm:text-3xl"
            >
              Så körs det
            </h2>
            <p className="mt-4 leading-relaxed text-slate-600">
              agentmejl körs på din egen dator. Det krävs Python 3.10 eller
              nyare. Programmet använder bara Pythons standardbibliotek, utan
              externa paket. Du startar antingen en MCP-server eller en HTTP-server.
            </p>

            <h3 className="mt-8 text-lg font-semibold text-brand">
              MCP-server över stdio
            </h3>
            <p className="mt-3 leading-relaxed text-slate-600">
              Starta servern så här och koppla den i agentens MCP-klient:
            </p>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-brand-dark px-4 py-3 text-sm text-slate-100">
              <code>python agentmejl.py mcp</code>
            </pre>
            <ul className="mt-4 space-y-3">
              {mcpTools.map((tool) => (
                <li
                  key={tool.name}
                  className="rounded-xl border border-slate-200 px-4 py-3"
                >
                  <code className="font-mono text-sm font-semibold text-brand">
                    {tool.name}
                  </code>
                  <span className="mt-1 block text-sm leading-relaxed text-slate-600">
                    {tool.description}
                  </span>
                </li>
              ))}
            </ul>

            <h3 className="mt-10 text-lg font-semibold text-brand">
              HTTP JSON-server
            </h3>
            <p className="mt-3 leading-relaxed text-slate-600">
              HTTP-servern lyssnar på 127.0.0.1. Varje anrop kräver headern{" "}
              <code className="font-mono text-sm text-brand">
                Authorization: Bearer &lt;key&gt;
              </code>
              . En agent på en annan maskin kan nå servern genom en tunnel, till
              exempel{" "}
              <code className="font-mono text-sm text-brand">ngrok http 8765</code>
              .
            </p>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-brand-dark px-4 py-3 text-sm text-slate-100">
              <code>python agentmejl.py serve</code>
            </pre>
          </section>

          <section className="mt-14" aria-labelledby="http-andpunkter">
            <h2
              id="http-andpunkter"
              className="font-display text-2xl font-semibold tracking-tight text-brand sm:text-3xl"
            >
              HTTP-ändpunkter
            </h2>
            <p className="mt-4 leading-relaxed text-slate-600">
              Svaren är JSON. Sökvägarna nedan är de som finns i version 1.
            </p>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
                <caption className="sr-only">
                  HTTP-ändpunkter i agentmejl version 1
                </caption>
                <thead className="bg-slate-50 text-brand">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Metod
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Sökväg
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Vad den gör
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {endpoints.map((endpoint) => (
                    <tr
                      key={`${endpoint.method} ${endpoint.path}`}
                      className="border-t border-slate-200"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-brand">
                        {endpoint.method}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-800">
                        {endpoint.path}
                      </td>
                      <td className="px-4 py-3 leading-relaxed text-slate-600">
                        {endpoint.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-14" aria-labelledby="sakerhet">
            <h2
              id="sakerhet"
              className="font-display text-2xl font-semibold tracking-tight text-brand sm:text-3xl"
            >
              Säkerhet
            </h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-slate-600">
              <li>
                Mejllösenord och API-nyckel ligger i en lokal{" "}
                <code className="font-mono text-sm text-brand">.env</code>. De
                skickas inte till AI-agenten och inte till fourdays.ai.
                Inloggningen mot mejlservern sker som vanligt via IMAP och SMTP
                från datorn där agentmejl körs.
              </li>
              <li>
                HTTP-servern kräver{" "}
                <code className="font-mono text-sm text-brand">
                  Authorization: Bearer &lt;key&gt;
                </code>{" "}
                på varje anrop.
              </li>
              <li>
                Utskick är av som standard. Det slås på med{" "}
                <code className="font-mono text-sm text-brand">
                  AGENTMEJL_ALLOW_SEND=true
                </code>{" "}
                och kräver API-nyckel. Taket är 20 mejl per timme och brevlåda.
              </li>
              <li>
                Svar sätter{" "}
                <code className="font-mono text-sm text-brand">In-Reply-To</code>{" "}
                och{" "}
                <code className="font-mono text-sm text-brand">References</code>
                , och en kopia sparas i Skickat.
              </li>
              <li>
                Bilagor kan vara högst 10 MB totalt. Filnamn saneras.
              </li>
              <li>
                Listning och läsning använder{" "}
                <code className="font-mono text-sm text-brand">BODY.PEEK</code>{" "}
                och markerar inte mejl som lästa.
              </li>
            </ul>
          </section>

          <section className="mt-14" aria-labelledby="kallkod">
            <h2
              id="kallkod"
              className="font-display text-2xl font-semibold tracking-tight text-brand sm:text-3xl"
            >
              Källkod
            </h2>
            <p className="mt-4 leading-relaxed text-slate-600">
              agentmejl är öppen källkod under MIT-licens. Repositoryt ligger
              på GitHub:{" "}
              <a
                href={GITHUB_URL}
                className="font-semibold text-accent-dim underline-offset-2 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="github.com/hazzler78/agentmejl (öppnas i ny flik)"
              >
                github.com/hazzler78/agentmejl
              </a>
              . Den här sidan är{" "}
              <Link
                href={PATH}
                className="font-semibold text-accent-dim underline-offset-2 hover:underline"
              >
                {siteConfig.url}
                {PATH}
              </Link>
              .
            </p>
            <div className="mt-8">
              <Button asChild size="lg">
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Öppna repositoryt (öppnas i ny flik)"
                >
                  Öppna repositoryt
                </a>
              </Button>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
