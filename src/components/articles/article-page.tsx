import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { PageAiActions } from "@/components/page-ai-actions";
import {
  BOOK_AMAZON_REL,
  BOOK_COVER_ALT,
  BOOK_COVER_HEIGHT,
  BOOK_COVER_SRC,
  BOOK_COVER_WIDTH,
  BOOK_KINDLE_URL,
  BOOK_PAPERBACK_URL,
} from "@/content/boken";
import { getBookingUrl, siteConfig } from "@/lib/site";
import type { Article } from "@/lib/articles";

function BookBuyLinks({ tone }: { tone: "light" | "dark" }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Button asChild size="lg">
        <a href={BOOK_KINDLE_URL} target="_blank" rel={BOOK_AMAZON_REL}>
          Köp boken på Amazon
        </a>
      </Button>
      <Button
        asChild
        size="lg"
        variant={tone === "dark" ? "secondary" : "outline"}
      >
        <a href={BOOK_PAPERBACK_URL} target="_blank" rel={BOOK_AMAZON_REL}>
          Köp pocket på Amazon
        </a>
      </Button>
    </div>
  );
}

function formatDate(value?: string) {
  if (!value) return null;
  try {
    return new Intl.DateTimeFormat("sv-SE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function isAgentLeadArticle(slug: string) {
  return slug === "vad-ar-en-ai-agent";
}

function isProofPackageArticle(slug: string) {
  return slug === "bevispaketet";
}

function isBookArticle(slug: string) {
  return slug === "boken";
}

/** Splits the agent article so a next-step block can sit after the summary. */
const AGENT_NEXT_STEP_MARKER = "<!--agent-next-step-->";

const articleProseClass =
  "prose-article space-y-8 text-base leading-relaxed text-slate-600 [&_a]:font-medium [&_a]:text-accent-dim [&_a]:underline-offset-2 hover:[&_a]:underline [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-brand [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-brand [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_strong]:text-brand [&_ul]:list-disc [&_ul]:pl-6";

function BookingCta({
  variant,
}: {
  variant: "default" | "outline" | "secondary";
}) {
  return (
    <Button asChild size="lg" variant={variant} className="w-full sm:w-auto">
      <a href={getBookingUrl()} target="_blank" rel="noopener noreferrer">
        Boka 30 min
      </a>
    </Button>
  );
}

function WebinarCta({
  variant,
}: {
  variant: "default" | "outline" | "secondary";
}) {
  return (
    <Button asChild size="lg" variant={variant} className="w-full sm:w-auto">
      <Link href="/webbinar">Se webbinaret</Link>
    </Button>
  );
}

function AgentNextStepLinks({
  tone,
  lead,
}: {
  tone: "light" | "dark";
  lead: "webinar" | "booking";
}) {
  const secondary = tone === "dark" ? "secondary" : "outline";
  const booking = (
    <BookingCta variant={lead === "booking" ? "default" : secondary} />
  );
  const webinar = (
    <WebinarCta variant={lead === "webinar" ? "default" : secondary} />
  );

  return (
    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
      {lead === "webinar" ? (
        <>
          {webinar}
          {booking}
        </>
      ) : (
        <>
          {booking}
          {webinar}
        </>
      )}
    </div>
  );
}

export function ArticlePage({ article }: { article: Article }) {
  const publishedLabel = formatDate(article.published);
  const modifiedLabel = formatDate(article.modified);
  const agentLead = isAgentLeadArticle(article.slug);
  const proofPackage = isProofPackageArticle(article.slug);
  const bookPage = isBookArticle(article.slug);
  const agentBody = agentLead
    ? article.body.split(AGENT_NEXT_STEP_MARKER)
    : null;
  const agentIntro = agentBody?.length === 2 ? agentBody[0] : null;
  const agentRest = agentBody?.length === 2 ? agentBody[1] : null;

  return (
    <>
      <Header />
      <main className="bg-slate-50 pt-24 pb-16">
        <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <nav className="mb-6 text-sm text-slate-500" aria-label="Brödsmulor">
            <Link href="/" className="hover:text-accent-dim">
              Hem
            </Link>
            {article.section ? (
              <>
                {" "}
                <span aria-hidden="true">/</span>{" "}
                <Link
                  href={article.section.href}
                  className="hover:text-accent-dim"
                >
                  {article.section.name}
                </Link>
              </>
            ) : null}{" "}
            <span aria-hidden="true">/</span>{" "}
            <span className="text-slate-700">
              {article.breadcrumbName || article.h1}
            </span>
          </nav>

          <header>
            {article.eyebrow && (
              <p className="mb-2 text-sm font-semibold text-accent">
                {article.eyebrow.replace(/&amp;/g, "&")}
              </p>
            )}
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-brand sm:text-4xl">
              {article.h1}
            </h1>
            {(article.author || publishedLabel || modifiedLabel) && (
              <p className="mt-4 flex flex-wrap items-center gap-x-2 text-sm text-slate-500">
                {article.author && (
                  <span>
                    Av{" "}
                    {article.author.url ? (
                      <a
                        href={article.author.url}
                        className="font-medium text-slate-600 underline-offset-2 hover:underline"
                      >
                        {article.author.name}
                      </a>
                    ) : (
                      article.author.name
                    )}
                    {article.author.bylineDetail
                      ? `, ${article.author.bylineDetail}`
                      : null}
                  </span>
                )}
                {article.author && (publishedLabel || modifiedLabel) && (
                  <span aria-hidden="true">·</span>
                )}
                {publishedLabel && (
                  <time dateTime={article.published}>
                    Publicerad {publishedLabel}
                  </time>
                )}
                {publishedLabel && modifiedLabel && (
                  <span aria-hidden="true">·</span>
                )}
                {modifiedLabel && (
                  <time dateTime={article.modified}>
                    Uppdaterad {modifiedLabel}
                  </time>
                )}
              </p>
            )}
            <PageAiActions mdPath={`/${article.slug}.md`} className="mt-4" />
            {article.lead && (
              <p className="mt-5 text-lg leading-relaxed text-slate-600">
                {article.lead}
              </p>
            )}
            {bookPage && (
              <div className="mt-8 grid gap-6 sm:grid-cols-[220px_1fr] sm:items-start">
                <Image
                  src={BOOK_COVER_SRC}
                  alt={BOOK_COVER_ALT}
                  width={BOOK_COVER_WIDTH}
                  height={BOOK_COVER_HEIGHT}
                  priority
                  className="mx-auto h-auto w-full max-w-[280px] rounded-2xl border border-slate-200 shadow-sm sm:mx-0"
                />
                <div>
                  <dl className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-accent">
                        Författare
                      </dt>
                      <dd className="mt-1 text-sm font-semibold leading-snug text-brand">
                        Joseph Tran
                        <span className="mt-1 block text-xs font-medium text-slate-500">
                          Förlag: 4 Days AI AB
                        </span>
                      </dd>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-accent">
                        Omfång
                      </dt>
                      <dd className="mt-1 text-sm font-semibold leading-snug text-brand">
                        129 sidor, svenska
                      </dd>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:col-span-2">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-accent">
                        Format
                      </dt>
                      <dd className="mt-1 text-sm font-semibold leading-snug text-brand">
                        Kindle och pocket
                        <span className="mt-1 block text-xs font-medium text-slate-500">
                          ISBN-13 pocket 9798165121296. Pris och format visas på
                          Amazon.
                        </span>
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-4">
                    <BookBuyLinks tone="light" />
                  </div>
                </div>
              </div>
            )}
            {proofPackage && (
              <dl className="mt-8 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-accent">
                    Mätning
                  </dt>
                  <dd className="mt-1 text-sm font-semibold leading-snug text-brand">
                    Fem veckor, era egna siffror
                  </dd>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-accent">
                    Garanti
                  </dt>
                  <dd className="mt-1 text-sm font-semibold leading-snug text-brand">
                    Minst fyra sparade timmar per person och vecka
                  </dd>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-accent">
                    Pris
                  </dt>
                  <dd className="mt-1 text-sm font-semibold leading-snug text-brand">
                    45 000–85 000 kr exkl. moms
                    <span className="mt-1 block text-xs font-medium text-slate-500">
                      Grundarpris 45 000 kr för de tre första som bokar senast
                      31 oktober 2026
                    </span>
                  </dd>
                </div>
              </dl>
            )}
          </header>

          {agentIntro && agentRest ? (
            <>
              <div
                className={`${articleProseClass} mt-10`}
                dangerouslySetInnerHTML={{ __html: agentIntro }}
              />
              <aside
                className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
                aria-label="Nästa steg"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                  Nästa steg
                </p>
                <h2 className="mt-2 text-xl font-bold leading-snug text-brand sm:text-2xl">
                  Vill ni se hur en agent arbetar i praktiken?
                </h2>
                <p className="mt-3 leading-relaxed text-slate-600">
                  Webbinaret visar ett avgränsat exempel. Vill ni titta på ett
                  flöde hos er, går det att boka 30 minuter.
                </p>
                <AgentNextStepLinks tone="light" lead="webinar" />
              </aside>
              <div
                className={articleProseClass}
                dangerouslySetInnerHTML={{ __html: agentRest }}
              />
            </>
          ) : (
            <div
              className={`${articleProseClass} mt-10`}
              dangerouslySetInnerHTML={{ __html: article.body }}
            />
          )}

          {article.related.length > 0 && (
            <aside className="mt-14" aria-label="Relaterade guider">
              <h2 className="mb-4 text-xl font-bold text-brand">
                Relaterade guider
              </h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {article.related.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-accent/40 hover:shadow-md"
                  >
                    <span className="block font-semibold text-brand">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-sm text-slate-500">
                      {item.description}
                    </span>
                  </Link>
                ))}
              </div>
            </aside>
          )}

          {!article.isLegal && (
            <div
              id={
                bookPage ? "kop" : proofPackage ? "kontakt" : agentLead ? "kom-igang" : undefined
              }
              className={`mt-14 scroll-mt-24 rounded-3xl bg-brand text-white shadow-[var(--shadow-premium)] ${agentLead ? "p-5 sm:p-8" : "p-8"}`}
            >
              <h2 className="text-2xl font-bold">
                {bookPage
                  ? "Köp boken"
                  : agentLead
                    ? "Vill ni komma igång med en första testagent?"
                    : proofPackage
                      ? "Vill du veta vad AI ger er?"
                      : article.slug === "bemanningsplanering-ai"
                        ? "Vill ni kartlägga er bemanningsplanering?"
                        : "Vill du se hur en 4-dagarsvecka kan se ut hos er?"}
              </h2>
              <p className="mt-3 text-slate-300">
                {bookPage ? (
                  "Pris och format visas på Amazon."
                ) : agentLead ? (
                  "Boka 30 minuter så tittar vi på ett avgränsat flöde hos er. Eller se webbinaret, där vi går igenom hur en första agent kan se ut."
                ) : proofPackage ? (
                  <>
                    Hör av dig via 4days.ai. Boka 30 minuter, eller mejla{" "}
                    <a
                      href={`mailto:${siteConfig.email}?subject=Bevispaketet%20via%204days.ai`}
                      className="font-medium text-white underline-offset-2 hover:underline"
                    >
                      {siteConfig.email}
                    </a>
                    .
                  </>
                ) : article.slug === "bemanningsplanering-ai" ? (
                  "Berätta hur schemat läggs idag. Vi kartlägger var superintelligens kan ta det regelstyrda räknandet – utan att lova en siffra i förväg."
                ) : (
                  "Nyhetsbrevet En dag mer: ett mejl i veckan om vad superintelligens (SI) betyder för er, och en sak att göra i veckan. Du bekräftar via mejl. Eller boka ett kort intro-call."
                )}
              </p>
              {agentLead ? (
                <AgentNextStepLinks tone="dark" lead="booking" />
              ) : (
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  {bookPage ? (
                    <BookBuyLinks tone="dark" />
                  ) : proofPackage ? (
                    <>
                      <Button asChild size="lg">
                        <a
                          href={getBookingUrl()}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Boka 30 min intro
                        </a>
                      </Button>
                      <Button asChild size="lg" variant="secondary">
                        <a
                          href={`mailto:${siteConfig.email}?subject=Bevispaketet%20via%204days.ai`}
                        >
                          Mejla {siteConfig.email}
                        </a>
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button asChild size="lg">
                        <Link href="/nyhetsbrev">Nyhetsbrevet En dag mer</Link>
                      </Button>
                      <Button asChild size="lg" variant="secondary">
                        <a
                          href={getBookingUrl()}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Boka 30 min intro
                        </a>
                      </Button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </article>
      </main>
      <Footer
        omitHrefs={
          proofPackage || bookPage
            ? ["/100-80-100-modellen"]
            : agentLead
              ? ["/gratis-guide-hermes-agenter"]
              : undefined
        }
      />
    </>
  );
}
