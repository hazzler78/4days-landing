import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

function pdfStrings(file: string): string {
  const raw = readFileSync(file, "latin1");
  const parts: string[] = [];
  const re = /\((?:\\[0-7]{1,3}|\\.|[^\\)])*\)/g;
  for (const match of raw.matchAll(re)) {
    const inner = match[0].slice(1, -1);
    let out = "";
    for (let i = 0; i < inner.length; i += 1) {
      if (inner[i] !== "\\") {
        out += inner[i];
        continue;
      }
      const octal = inner.slice(i + 1).match(/^[0-7]{1,3}/);
      if (octal) {
        out += String.fromCharCode(parseInt(octal[0], 8));
        i += octal[0].length;
      } else {
        out += inner[i + 1] ?? "";
        i += 1;
      }
    }
    parts.push(out);
  }
  return parts.join("\n");
}

describe("Publiceringslistan PDF", () => {
  const text = pdfStrings("public/downloads/publiceringslistan.pdf");

  it("is a single A4 page", () => {
    const raw = readFileSync("public/downloads/publiceringslistan.pdf", "latin1");
    assert.match(raw, /^%PDF-1\.4/);
    assert.match(raw, /\/Count 1/);
    assert.match(raw, /\/MediaBox \[0 0 595 842\]/);
  });

  it("lists one row per channel and the check questions", () => {
    for (const channel of [
      "Webb",
      "Nyhetsbrev",
      "LinkedIn",
      "Kundmejl",
      "Offerter",
      "Chattbot",
    ]) {
      assert.match(text, new RegExp(channel));
    }
    assert.match(text, /superintelligens \(SI\)/);
    assert.match(text, /Får göras med SI/);
    assert.match(text, /Godkännande/);
    assert.match(text, /Har en människa som kan ämnet läst det här\?/);
    assert.match(
      text,
      /Om en maskin svarar: säger den tydligt att den är en maskin\?/
    );
    assert.match(text, /Stämmer källorna\?/);
  });

  it("includes the starter prompt, disclaimer and footer", () => {
    const flat = text.replace(/\s+/g, " ");
    assert.match(
      flat,
      /Här är en lista över det vi publicerar: \[klistra in\]\. Markera vad som kan vara skrivet eller skapat med SI, och föreslå för varje del en fråga vi bör ställa innan det publiceras\. Ge inga juridiska råd och fatta inga beslut åt oss\./
    );
    assert.match(
      flat,
      /Det här är ett arbetsunderlag, inte juridisk rådgivning\. Märkningsregler kan ändras, så kontrollera vad som gäller för er\./
    );
    assert.match(
      text,
      /Från nyhetsbrevet En dag mer, nr 5 · 4days\.ai · En dag mer frihet\. Med AI\./
    );
  });
});
