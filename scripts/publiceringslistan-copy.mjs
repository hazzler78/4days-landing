/** Copy for the one-page Publiceringslistan PDF. Swedish, one SI expansion. */

export const pdfTitle = "Publiceringslistan";

export const pdfIntro =
  "En checklista för svenska kunskapsbolag. Gå igenom vad ni publicerar. Markera vad som får vara skrivet eller skapat med superintelligens (SI). En människa som kan ämnet godkänner innan det går ut.";

export const pdfColumns = [
  "Kanal",
  "Publicerar vi?",
  "Får skrivas eller skapas med SI?",
  "Godkännande",
];

export const pdfRows = [
  [
    "Webb",
    "[ ]",
    "Ja, när en människa som kan ämnet har läst det",
    "Den som ansvarar för webbplatsen",
  ],
  [
    "Nyhetsbrev",
    "[ ]",
    "Ja, när en människa som kan ämnet har läst det",
    "Den som äger brevet",
  ],
  [
    "LinkedIn",
    "[ ]",
    "Ja, i personens eget namn, efter läsning",
    "Personen som publicerar",
  ],
  [
    "Kundmejl",
    "[ ]",
    "Ja, när avsändaren har läst och kan stå för det",
    "Avsändaren",
  ],
  [
    "Offerter",
    "[ ]",
    "Ja, som utkast tills ansvarig har godkänt",
    "Ansvarig säljare",
  ],
  [
    "Chattbot",
    "[ ]",
    "Ja, om det är tydligt att den är en maskin",
    "Den som ansvarar för boten",
  ],
];

export const pdfQuestionsTitle = "Tre frågor innan det publiceras";

export const pdfQuestions = [
  "Har en människa som kan ämnet läst det här?",
  "Om en maskin svarar: säger den tydligt att den är en maskin?",
  "Kan vi visa var uppgifterna kommer ifrån?",
];

export const pdfPromptTitle = "Startprompt";

export const pdfPrompt =
  "Här är en lista över det vi publicerar: [klistra in]. Markera vad som kan vara skrivet eller skapat med SI, och föreslå för varje del en fråga vi bör ställa innan det publiceras. Ge inga juridiska råd och fatta inga beslut åt oss.";

export const pdfDisclaimer =
  "Det här är ett arbetsunderlag, inte juridisk rådgivning. Märkningsregler kan ändras, så kontrollera vad som gäller för er.";

export const pdfFooter =
  "Från nyhetsbrevet En dag mer, nr 5 · 4days.ai · En dag mer frihet. Med AI.";
