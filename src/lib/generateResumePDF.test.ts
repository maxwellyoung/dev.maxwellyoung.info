import test from "node:test";
import assert from "node:assert/strict";
import { buildResumePDF, sanitizeForPDF } from "./generateResumePDF";
import { resumeData } from "./resumeData";
import { getCaseStudy } from "./caseStudies";

test("resume PDF fits strictly on one A4 page with bottom margin intact and direct proof links", () => {
  const { pdf, finalY, pageHeight, marginBottom } = buildResumePDF("a4");
  assert.equal(pdf.getNumberOfPages(), 1, "Resume PDF must fit on exactly 1 A4 page");
  assert.equal(Math.round(pdf.internal.pageSize.getWidth()), 595, "A4 width must be ~595pt");
  assert.equal(Math.round(pageHeight), 842, "A4 height must be ~842pt");
  assert.ok(
    finalY <= pageHeight - marginBottom,
    `Resume content overflowed bottom margin: finalY=${finalY.toFixed(1)}, limit=${pageHeight - marginBottom}`
  );
  const rawPdf = pdf.output("datauristring");
  const decoded = Buffer.from(rawPdf.split(",")[1] ?? "", "base64").toString("latin1");
  assert.match(decoded, /dev\.maxwellyoung\.info\/case-study\/silk/);
  assert.match(decoded, /github\.com\/pingdotgg\/t3code\/pull\/24777/);
});

test("resume PDF fits strictly on one US Letter page with bottom margin intact", () => {
  const { pdf, finalY, pageHeight, marginBottom } = buildResumePDF("letter");
  assert.equal(pdf.getNumberOfPages(), 1, "US Letter Resume PDF must fit on exactly 1 page");
  assert.equal(Math.round(pdf.internal.pageSize.getWidth()), 612, "US Letter width must be 612pt");
  assert.equal(Math.round(pageHeight), 792, "US Letter height must be 792pt");
  assert.ok(
    finalY <= pageHeight - marginBottom,
    `US Letter resume overflowed bottom margin: finalY=${finalY.toFixed(1)}, limit=${pageHeight - marginBottom}`
  );
  const rawPdf = pdf.output("datauristring");
  const decoded = Buffer.from(rawPdf.split(",")[1] ?? "", "base64").toString("latin1");
  assert.match(decoded, /dev\.maxwellyoung\.info\/case-study\/silk/);
  assert.match(decoded, /github\.com\/pingdotgg\/t3code\/pull\/24777/);
});

test("resume data contains no em dashes and includes full-stack proof", () => {
  const serialized = JSON.stringify(resumeData);
  assert.doesNotMatch(serialized, /\u2014/, "Resume data should not contain em dashes");
  assert.equal(resumeData.title, "Software Engineer");
  assert.match(serialized, /Redis/);
  assert.match(serialized, /PostgreSQL/);
  assert.match(serialized, /on-device transcription/);
  assert.match(serialized, /MCP/);
  assert.match(serialized, /15 merged PRs/);
  assert.match(serialized, /J-1 eligible/);
  assert.match(serialized, /Sep 2025 - Dec 2026/);
  assert.ok(getCaseStudy("silk"), "Silk architectural case study must exist");
});

test("sanitizeForPDF normalizes unicode punctuation cleanly", () => {
  assert.equal(sanitizeForPDF("A \u2014 B \u2013 C \u2018x\u2019 \u201Cy\u201D\u2026"), `A - B - C 'x' "y"...`);
});
