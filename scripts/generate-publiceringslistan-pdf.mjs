/**
 * One-page checklist PDF for /downloads/publiceringslistan.pdf.
 * Helvetica + WinAnsi, so Swedish letters are octal escapes in the file.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const outPath = join(
  dirname(fileURLToPath(import.meta.url)),
  "../public/downloads/publiceringslistan.pdf"
);

function esc(text) {
  let out = "";
  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (ch === "\\") out += "\\\\";
    else if (ch === "(") out += "\\(";
    else if (ch === ")") out += "\\)";
    else if (code > 255) throw new Error(`Unsupported character: ${ch}`);
    else if (code > 126) out += `\\${code.toString(8).padStart(3, "0")}`;
    else out += ch;
  }
  return out;
}

function wrap(text, width) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

const channels = [
  "Webb",
  "Nyhetsbrev",
  "LinkedIn",
  "Kundmejl",
  "Offerter",
  "Chattbot",
];

const questions = [
  "Har en människa som kan ämnet läst det här?",
  "Om en maskin svarar: säger den tydligt att den är en maskin?",
  "Stämmer källorna?",
];

const prompt =
  "Här är en lista över det vi publicerar: [klistra in]. Markera vad som kan vara skrivet eller skapat med SI, och föreslå för varje del en fråga vi bör ställa innan det publiceras. Ge inga juridiska råd och fatta inga beslut åt oss.";

const disclaimer =
  "Det här är ett arbetsunderlag, inte juridisk rådgivning. Märkningsregler kan ändras, så kontrollera vad som gäller för er.";

const footer =
  "Från nyhetsbrevet En dag mer, nr 5 · 4days.ai · En dag mer frihet. Med AI.";

const ops = [];
const text = (font, size, x, y, value) => {
  ops.push(`BT /${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${esc(value)}) Tj ET`);
};

const pageWidth = 595;
const left = 42;
const right = pageWidth - 42;
let y = 800;

text("F2", 11, left, y, "4days.ai");
text("F1", 9, left + 70, y, "En dag mer frihet. Med AI.");
y -= 28;
text("F2", 20, left, y, "Publiceringslistan");
y -= 16;
text(
  "F1",
  10,
  left,
  y,
  "En rad per kanal. Markera vad som får göras med superintelligens (SI)."
);
y -= 22;

const colSi = 250;
const colOk = 360;
ops.push(
  `0.93 0.95 0.94 rg ${left} ${y - 4} ${right - left} 18 re f`,
  `0 0 0 RG ${left} ${y - 4} ${right - left} 18 re S`,
  `0 0 0 rg`
);
text("F2", 9, left + 8, y, "Kanal");
text("F2", 9, colSi, y, "Får göras med SI");
text("F2", 9, colOk, y, "Godkännande");
y -= 22;

for (const channel of channels) {
  ops.push(`${left} ${y - 6} ${right - left} 20 re S`);
  ops.push(`${left + 8} ${y - 2} 9 9 re S`);
  text("F1", 10, left + 24, y, channel);
  ops.push(`${colSi} ${y - 2} 9 9 re S`);
  ops.push(`${colOk} ${y - 4} 150 14 re S`);
  y -= 22;
}

y -= 8;
text(
  "F1",
  8,
  left,
  y,
  "Bocka i rutan om kanalen får göras med SI. Skriv godkännandenivå, till exempel ingen, kollega eller chef."
);
y -= 26;
text("F2", 12, left, y, "Frågor innan det publiceras");
y -= 18;
for (const question of questions) {
  ops.push(`${left} ${y - 2} 9 9 re S`);
  text("F1", 10, left + 16, y, question);
  y -= 16;
}

y -= 12;
text("F2", 12, left, y, "Startprompt");
y -= 14;
const promptLines = wrap(prompt, 92);
const boxHeight = promptLines.length * 13 + 12;
ops.push(`${left} ${y - boxHeight + 12} ${right - left} ${boxHeight} re S`);
let promptY = y;
for (const line of promptLines) {
  text("F1", 9, left + 8, promptY, line);
  promptY -= 13;
}
y = promptY - 8;

const disclaimerLines = wrap(disclaimer, 100);
for (const line of disclaimerLines) {
  text("F1", 8, left, y, line);
  y -= 11;
}

text("F1", 8, left, 36, footer);

const stream = ops.join("\n");
const objects = [];
const add = (body) => {
  objects.push(body);
  return objects.length;
};

const font1 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
const font2 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
const contents = add(`<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`);
const page = add(
  `<< /Type /Page /Parent PAGES 0 R /MediaBox [0 0 595 842] /Contents ${contents} 0 R /Resources << /Font << /F1 ${font1} 0 R /F2 ${font2} 0 R >> >> >>`
);
const pages = add(`<< /Type /Pages /Kids [${page} 0 R] /Count 1 >>`);
const catalog = add(`<< /Type /Catalog /Pages ${pages} 0 R >>`);

let pdf = "%PDF-1.4\n";
const offsets = [0];
const body = objects
  .map((object, index) => {
    const rendered = object.replace("Parent PAGES 0 R", `Parent ${pages} 0 R`);
    const chunk = `${index + 1} 0 obj\n${rendered}\nendobj\n`;
    offsets.push(Buffer.byteLength(pdf, "latin1"));
    pdf += chunk;
    return chunk;
  })
  .join("");
void body;

const xrefAt = Buffer.byteLength(pdf, "latin1");
pdf += `xref\n0 ${objects.length + 1}\n`;
pdf += "0000000000 65535 f \n";
for (let i = 1; i <= objects.length; i += 1) {
  pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
}
pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`;

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, pdf, "latin1");
console.log(`wrote ${outPath} (${Buffer.byteLength(pdf, "latin1")} bytes)`);
