import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  pdfDisclaimer,
  pdfFooter,
  pdfPrompt,
  pdfQuestions,
  pdfRows,
  pdfTitle,
} from "../scripts/publiceringslistan-copy.mjs";

describe("Publiceringslistan copy", () => {
  it("keeps the checklist title, questions, prompt, disclaimer and footer", () => {
    assert.equal(pdfTitle, "Publiceringslistan");
    assert.deepEqual(
      pdfRows.map((row) => row[0]),
      ["Webb", "Nyhetsbrev", "LinkedIn", "Kundmejl", "Offerter", "Chattbot"]
    );
    assert.equal(
      pdfQuestions[0],
      "Har en människa som kan ämnet läst det här?"
    );
    assert.equal(
      pdfQuestions[1],
      "Om en maskin svarar: säger den tydligt att den är en maskin?"
    );
    assert.match(pdfQuestions[2], /var uppgifterna kommer ifrån/);
    assert.equal(
      pdfPrompt,
      "Här är en lista över det vi publicerar: [klistra in]. Markera vad som kan vara skrivet eller skapat med SI, och föreslå för varje del en fråga vi bör ställa innan det publiceras. Ge inga juridiska råd och fatta inga beslut åt oss."
    );
    assert.equal(
      pdfDisclaimer,
      "Det här är ett arbetsunderlag, inte juridisk rådgivning. Märkningsregler kan ändras, så kontrollera vad som gäller för er."
    );
    assert.equal(
      pdfFooter,
      "Från nyhetsbrevet En dag mer, nr 5 · 4days.ai · En dag mer frihet. Med AI."
    );
  });
});