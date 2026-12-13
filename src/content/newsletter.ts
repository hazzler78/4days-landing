import { siteConfig } from "@/lib/site";

/** Weekly newsletter. First mention of the technology uses the long form. */
export const newsletterName = "En dag mer";

export const newsletterPromise =
  "Ett mejl i veckan: vad superintelligens (SI) betyder för er, och en sak att göra i veckan.";

export const newsletterConsent =
  "Ja, skicka mig nyhetsbrevet En dag mer, ett mejl i veckan. Avanmäl när du vill.";

/** Optional, unticked, on forms whose main consent is something else. */
export const newsletterAlsoConsent =
  "Skicka mig också nyhetsbrevet En dag mer (ett mejl i veckan)";

export const publicationListConsent =
  "Skicka mig Publiceringslistan och nyhetsbrevet En dag mer, ett mejl i veckan. Avanmäl när du vill.";

export const publicationListPdfPath = "/downloads/publiceringslistan.pdf";

export const newsletterConfirmNote =
  "Kolla din inkorg och bekräfta via mejlet. Först då börjar En dag mer.";

export const personalizationNote = "Valfritt, så kan vi göra brevet personligt.";

export const newsletterPath = "/nyhetsbrev";

export const publicationListPath = "/publiceringslistan";

export const newsletterSlogan = siteConfig.slogan;
