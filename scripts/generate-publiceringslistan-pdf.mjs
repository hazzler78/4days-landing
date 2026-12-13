#!/usr/bin/env node
/**
 * One-page PDF for /publiceringslistan.
 * Run: node scripts/generate-publiceringslistan-pdf.mjs
 *
 * Embeds Liberation Sans so å, ä and ö survive. Output is committed at
 * public/downloads/publiceringslistan.pdf.
 */
import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PDFDocument, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import {
  pdfColumns,
  pdfDisclaimer,
  pdfFooter,
  pdfIntro,
  pdfPrompt,
  pdfPromptTitle,
  pdfQuestions,
  pdfQuestionsTitle,
  pdfRows,
  pdfTitle,
} from "./publiceringslistan-copy.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "downloads", "publiceringslistan.pdf");

const FONT_DIR = "/usr/share/fonts/truetype/liberation";
const REGULAR = path.join(FONT_DIR, "LiberationSans-Regular.ttf");
const BOLD = path.join(FONT_DIR, "LiberationSans-Bold.ttf");

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 40;
const brand = rgb(0.059, 0.09, 0.165);
const accent = rgb(0.063, 0.725, 0.506);
const ink = rgb(0.12, 0.16, 0.22);
const muted = rgb(0.33, 0.38, 0.45);
const line = rgb(0.82, 0.86, 0.9);
const soft = rgb(0.945, 0.98, 0.965);
const white = rgb(1, 1, 1);

function wrap(text, font, size, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function main() {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const font = await doc.embedFont(await readFile(REGULAR), { subset: true });
  const bold = await doc.embedFont(await readFile(BOLD), { subset: true });
  const page = doc.addPage([PAGE_W, PAGE_H]);

  page.drawRectangle({
    x: 0,
    y: PAGE_H - 36,
    width: PAGE_W,
    height: 36,
    color: brand,
  });
  page.drawRectangle({
    x: 0,
    y: PAGE_H - 40,
    width: PAGE_W,
    height: 4,
    color: accent,
  });
  page.drawText("4days.ai", {
    x: MARGIN,
    y: PAGE_H - 24,
    size: 11,
    font: bold,
    color: white,
  });
  const slogan = "En dag mer frihet. Med AI.";
  page.drawText(slogan, {
    x: PAGE_W - MARGIN - font.widthOfTextAtSize(slogan, 9),
    y: PAGE_H - 23,
    size: 9,
    font,
    color: rgb(0.75, 0.95, 0.88),
  });

  let y = PAGE_H - 72;
  page.drawText(pdfTitle, { x: MARGIN, y, size: 22, font: bold, color: brand });
  y -= 16;
  page.drawText("Checklista för svenska kunskapsbolag", {
    x: MARGIN,
    y,
    size: 11,
    font,
    color: muted,
  });
  y -= 22;

  const contentW = PAGE_W - MARGIN * 2;
  for (const lineText of wrap(pdfIntro, font, 10, contentW)) {
    page.drawText(lineText, { x: MARGIN, y, size: 10, font, color: ink });
    y -= 14;
  }
  y -= 10;

  const colW = [78, 78, 210, contentW - 78 - 78 - 210];
  const rowH = 36;
  const headerH = 22;
  let x = MARGIN;
  page.drawRectangle({
    x: MARGIN,
    y: y - headerH + 6,
    width: contentW,
    height: headerH,
    color: brand,
  });
  pdfColumns.forEach((label, i) => {
    page.drawText(label, {
      x: x + 6,
      y: y - 8,
      size: 8,
      font: bold,
      color: white,
    });
    x += colW[i];
  });
  y -= headerH;

  pdfRows.forEach((row, rowIndex) => {
    const top = y + 6;
    page.drawRectangle({
      x: MARGIN,
      y: top - rowH,
      width: contentW,
      height: rowH,
      color: rowIndex % 2 === 0 ? white : soft,
      borderColor: line,
      borderWidth: 0.4,
    });
    let cx = MARGIN;
    row.forEach((cell, i) => {
      const lines = wrap(cell, i === 0 ? bold : font, 8, colW[i] - 12);
      lines.forEach((text, lineIndex) => {
        page.drawText(text, {
          x: cx + 6,
          y: y - 8 - lineIndex * 11,
          size: 8,
          font: i === 0 ? bold : font,
          color: ink,
        });
      });
      cx += colW[i];
    });
    y -= rowH;
  });

  y -= 18;
  page.drawText(pdfQuestionsTitle, {
    x: MARGIN,
    y,
    size: 12,
    font: bold,
    color: brand,
  });
  y -= 16;
  pdfQuestions.forEach((question, index) => {
    const label = `${index + 1}.  ${question}`;
    page.drawText(label, { x: MARGIN, y, size: 10, font, color: ink });
    y -= 15;
  });

  y -= 8;
  page.drawText(pdfPromptTitle, {
    x: MARGIN,
    y,
    size: 12,
    font: bold,
    color: brand,
  });
  y -= 8;
  const promptLines = wrap(pdfPrompt, font, 9, contentW - 20);
  const boxH = promptLines.length * 12 + 16;
  page.drawRectangle({
    x: MARGIN,
    y: y - boxH,
    width: contentW,
    height: boxH,
    color: soft,
    borderColor: accent,
    borderWidth: 1,
  });
  let py = y - 16;
  for (const text of promptLines) {
    page.drawText(text, { x: MARGIN + 10, y: py, size: 9, font, color: ink });
    py -= 12;
  }
  y = y - boxH - 16;

  for (const text of wrap(pdfDisclaimer, font, 8, contentW)) {
    page.drawText(text, { x: MARGIN, y, size: 8, font, color: muted });
    y -= 11;
  }

  if (y < 48) {
    throw new Error(`Publiceringslistan spilled onto a second page (y=${y}).`);
  }

  page.drawRectangle({
    x: 0,
    y: 0,
    width: PAGE_W,
    height: 32,
    color: brand,
  });
  page.drawText(pdfFooter, {
    x: MARGIN,
    y: 12,
    size: 8,
    font,
    color: white,
  });

  await mkdir(path.dirname(OUT), { recursive: true });
  await writeFile(OUT, await doc.save());
  console.log(`Wrote ${OUT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
