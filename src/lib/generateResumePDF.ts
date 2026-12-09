"use client";

import jsPDF from "jspdf";
import { resumeData } from "./resumeData";
import { INTER_BOLD_TTF_BASE64, INTER_REGULAR_TTF_BASE64 } from "./resumePdfFonts";

type RGB = [number, number, number];

export type ResumePaperFormat = "a4" | "letter";

type PdfContext = {
  pdf: jsPDF;
  format: ResumePaperFormat;
  spacingScale: number;
  pageWidth: number;
  pageHeight: number;
  marginLeft: number;
  marginRight: number;
  marginTop: number;
  marginBottom: number;
  contentWidth: number;
  y: number;
  colors: {
    black: RGB;
    gray: RGB;
    lightGray: RGB;
    linkUnderline: RGB;
  };
};

export function sanitizeForPDF(text: string): string {
  return text
    .replace(/\u2192/g, "->")
    .replace(/\u2190/g, "<-")
    .replace(/\u2605/g, "*")
    .replace(/\s*\u2014\s*/g, " - ")
    .replace(/\u2013/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, "-")
    .replace(/\u2026/g, "...");
}

function createPdfContext(format: ResumePaperFormat = "a4"): PdfContext {
  const isLetter = format === "letter";
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format,
  });
  pdf.addFileToVFS("Inter-Regular.ttf", INTER_REGULAR_TTF_BASE64);
  pdf.addFont("Inter-Regular.ttf", "Inter", "normal");
  pdf.addFileToVFS("Inter-Bold.ttf", INTER_BOLD_TTF_BASE64);
  pdf.addFont("Inter-Bold.ttf", "Inter", "bold");
  pdf.setProperties({
    title: `${resumeData.name} - Resume`,
    author: resumeData.name,
    subject: resumeData.title,
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const marginLeft = isLetter ? 38 : 42;
  const marginRight = isLetter ? 38 : 42;
  const marginTop = isLetter ? 32 : 40;
  const marginBottom = isLetter ? 28 : 36;

  return {
    pdf,
    format,
    spacingScale: isLetter ? 0.945 : 1,
    pageWidth,
    pageHeight,
    marginLeft,
    marginRight,
    marginTop,
    marginBottom,
    contentWidth: pageWidth - marginLeft - marginRight,
    y: marginTop,
    colors: {
      black: [22, 22, 22],
      gray: [82, 82, 82],
      lightGray: [108, 108, 108],
      linkUnderline: [188, 188, 188],
    },
  };
}

function advance(context: PdfContext, pts: number) {
  context.y += pts * context.spacingScale;
}

function setFont(
  context: PdfContext,
  size: number,
  weight: "normal" | "bold" = "normal",
  color = context.colors.black
) {
  context.pdf.setFontSize(size);
  context.pdf.setFont("Inter", weight);
  context.pdf.setTextColor(...color);
}

function splitText(context: PdfContext, text: string, maxWidth: number): string[] {
  return context.pdf.splitTextToSize(sanitizeForPDF(text), maxWidth) as string[];
}

function writeWrappedText(
  context: PdfContext,
  text: string,
  x: number,
  maxWidth: number,
  lineHeight: number,
  inlineLinks?: { text: string; href: string }[]
) {
  const lines = splitText(context, text, maxWidth);
  const linkMap =
    inlineLinks && inlineLinks.length > 0
      ? new Map(inlineLinks.map((item) => [sanitizeForPDF(item.text), item.href]))
      : null;
  const pattern =
    inlineLinks && inlineLinks.length > 0
      ? new RegExp(
          `(${inlineLinks
            .map((item) =>
              sanitizeForPDF(item.text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
            )
            .join("|")})`,
          "g"
        )
      : null;

  for (const line of lines) {
    if (!pattern || !linkMap) {
      context.pdf.text(line, x, context.y);
      advance(context, lineHeight);
      continue;
    }

    let cursor = x;
    for (const part of line.split(pattern)) {
      if (!part) continue;
      const href = linkMap.get(part);
      if (href) {
        cursor += drawLinkedText(context, part, cursor, context.y, href, true);
      } else {
        context.pdf.text(part, cursor, context.y);
        cursor += context.pdf.getTextWidth(part);
      }
    }
    advance(context, lineHeight);
  }
}

function drawLinkedText(
  context: PdfContext,
  text: string,
  x: number,
  y: number,
  url: string,
  underline = true
): number {
  const clean = sanitizeForPDF(text);
  context.pdf.textWithLink(clean, x, y, { url });
  const width = context.pdf.getTextWidth(clean);
  if (underline) {
    context.pdf.setDrawColor(...context.colors.linkUnderline);
    context.pdf.setLineWidth(0.4);
    context.pdf.line(x, y + 2.2, x + width, y + 2.2);
  }
  return width;
}

/** Draw segments on one line, separated by a middle dot, linking those with a url. */
function writeLinkedLine(
  context: PdfContext,
  segments: { text: string; url?: string }[],
  x: number,
  y: number
) {
  const separator = "  ·  ";
  let cursor = x;
  segments.forEach((segment, index) => {
    const clean = sanitizeForPDF(segment.text);
    if (segment.url) {
      cursor += drawLinkedText(context, clean, cursor, y, segment.url, true);
    } else {
      context.pdf.text(clean, cursor, y);
      cursor += context.pdf.getTextWidth(clean);
    }
    if (index < segments.length - 1) {
      context.pdf.text(separator, cursor, y);
      cursor += context.pdf.getTextWidth(separator);
    }
  });
}

function writeSectionTitle(context: PdfContext, title: string, marginTop = 0) {
  advance(context, marginTop);
  setFont(context, 9.8, "bold", context.colors.black);
  context.pdf.text(title, context.marginLeft, context.y);
  advance(context, 4);
  context.pdf.setDrawColor(222, 222, 222);
  context.pdf.setLineWidth(0.5);
  context.pdf.line(
    context.marginLeft,
    context.y,
    context.pageWidth - context.marginRight,
    context.y
  );
  advance(context, 12.5);
}

function writeHeader(context: PdfContext) {
  setFont(context, 22, "bold", context.colors.black);
  context.pdf.text(sanitizeForPDF(resumeData.name), context.marginLeft, context.y);

  setFont(context, 11.5, "normal", context.colors.gray);
  const titleText = sanitizeForPDF(resumeData.title);
  const titleWidth = context.pdf.getTextWidth(titleText);
  context.pdf.text(
    titleText,
    context.pageWidth - context.marginRight - titleWidth,
    context.y
  );
  advance(context, 15);

  setFont(context, 8.6, "normal", context.colors.gray);
  writeLinkedLine(
    context,
    [
      { text: resumeData.contact.email, url: `mailto:${resumeData.contact.email}` },
      { text: resumeData.contact.github, url: `https://${resumeData.contact.github}` },
      { text: resumeData.contact.website, url: `https://${resumeData.contact.website}` },
      { text: "LinkedIn", url: `https://${resumeData.contact.linkedin}` },
      { text: resumeData.contact.location },
    ],
    context.marginLeft,
    context.y
  );
  advance(context, 14.5);

  setFont(context, 9.2, "normal", context.colors.black);
  writeWrappedText(
    context,
    resumeData.profile,
    context.marginLeft,
    context.contentWidth,
    12
  );
  advance(context, 4);
}

function writeExperience(context: PdfContext) {
  writeSectionTitle(context, "EXPERIENCE", 6);

  const bulletX = context.marginLeft + 4;
  const textX = context.marginLeft + 12;
  const bulletWidth = context.contentWidth - 12;

  for (const experience of resumeData.experience) {
    setFont(context, 9.6, "bold", context.colors.black);
    const companyWidth = experience.companyHref
      ? drawLinkedText(
          context,
          experience.company,
          context.marginLeft,
          context.y,
          experience.companyHref,
          false
        )
      : (() => {
          const clean = sanitizeForPDF(experience.company);
          context.pdf.text(clean, context.marginLeft, context.y);
          return context.pdf.getTextWidth(clean);
        })();

    setFont(context, 9.3, "normal", context.colors.gray);
    const roleLabel = sanitizeForPDF(` · ${experience.title}`);
    const roleX = context.marginLeft + companyWidth + 2;
    context.pdf.text(roleLabel, roleX, context.y);

    if (experience.caseStudyHref) {
      const afterRoleX = roleX + context.pdf.getTextWidth(roleLabel);
      setFont(context, 8.4, "normal", context.colors.gray);
      const sep = sanitizeForPDF(" · ");
      context.pdf.text(sep, afterRoleX, context.y);
      drawLinkedText(
        context,
        "Case study",
        afterRoleX + context.pdf.getTextWidth(sep),
        context.y,
        experience.caseStudyHref,
        true
      );
    }

    setFont(context, 8.5, "normal", context.colors.lightGray);
    const sanitizedDate = sanitizeForPDF(experience.date);
    const dateWidth = context.pdf.getTextWidth(sanitizedDate);
    context.pdf.text(
      sanitizedDate,
      context.pageWidth - context.marginRight - dateWidth,
      context.y
    );
    advance(context, 11);

    if (experience.summary) {
      setFont(context, 8.3, "normal", context.colors.gray);
      writeWrappedText(
        context,
        experience.summary,
        context.marginLeft,
        context.contentWidth,
        10.2
      );
      advance(context, 1.5);
    }

    setFont(context, 9, "normal", context.colors.black);
    for (const responsibility of experience.responsibilities) {
      const lines = splitText(context, responsibility, bulletWidth);
      lines.forEach((line, index) => {
        if (index === 0) {
          context.pdf.setFillColor(...context.colors.gray);
          context.pdf.circle(bulletX, context.y - 2.7, 1.35, "F");
        }
        context.pdf.text(line, textX, context.y);
        advance(context, 11.3);
      });
      advance(context, 2.6);
    }

    advance(context, 6);
  }
}

function writeSelectedWork(context: PdfContext) {
  writeSectionTitle(context, "SELECTED WORK", 6);

  for (const work of resumeData.selectedWork) {
    setFont(context, 9.5, "bold", context.colors.black);
    const nameWidth = drawLinkedText(
      context,
      work.name,
      context.marginLeft,
      context.y,
      work.href,
      true
    );

    setFont(context, 9.1, "normal", context.colors.gray);
    context.pdf.text(
      sanitizeForPDF(` · ${work.descriptor}`),
      context.marginLeft + nameWidth + 2,
      context.y
    );

    setFont(context, 8.5, "normal", context.colors.lightGray);
    const sanitizedDate = sanitizeForPDF(work.date);
    const dateWidth = context.pdf.getTextWidth(sanitizedDate);
    context.pdf.text(
      sanitizedDate,
      context.pageWidth - context.marginRight - dateWidth,
      context.y
    );
    advance(context, 12.2);

    setFont(context, 9, "normal", context.colors.black);
    writeWrappedText(
      context,
      work.summary,
      context.marginLeft,
      context.contentWidth,
      11.1,
      work.inlineLinks
    );
    advance(context, 7);
  }
}

function writeEducation(context: PdfContext) {
  writeSectionTitle(context, "EDUCATION", 6);

  for (const education of resumeData.education) {
    setFont(context, 9.4, "bold", context.colors.black);
    context.pdf.text(sanitizeForPDF(education.degree), context.marginLeft, context.y);
    advance(context, 11.5);

    // Keep institution and graduation date inline on one left-aligned line so
    // ATS / Poppler pdftotext extraction preserves exact reading order before SKILLS.
    setFont(context, 8.7, "normal", context.colors.gray);
    const institutionText = sanitizeForPDF(`${education.institution} · `);
    context.pdf.text(institutionText, context.marginLeft, context.y);
    const institutionWidth = context.pdf.getTextWidth(institutionText);

    setFont(context, 8.5, "normal", context.colors.lightGray);
    context.pdf.text(
      sanitizeForPDF(education.date),
      context.marginLeft + institutionWidth,
      context.y
    );
    advance(context, 11);
  }
}

function writeSkillLine(
  context: PdfContext,
  prefix: string,
  items: string[],
  lineHeight: number
) {
  setFont(context, 9, "bold", context.colors.black);
  const prefixWidth = context.pdf.getTextWidth(prefix);
  context.pdf.text(prefix, context.marginLeft, context.y);

  setFont(context, 9, "normal", context.colors.gray);
  const bodyOffset = prefixWidth + 2;
  const lines = splitText(
    context,
    items.join(", "),
    context.contentWidth - bodyOffset
  );

  lines.forEach((line, index) => {
    if (index > 0) {
      advance(context, lineHeight);
    }
    context.pdf.text(line, context.marginLeft + bodyOffset, context.y);
  });
}

function writeSkills(context: PdfContext) {
  writeSectionTitle(context, "SKILLS", 12);

  for (const skillGroup of resumeData.skills) {
    writeSkillLine(context, `${skillGroup.category}: `, skillGroup.items, 11.5);
    advance(context, 12.5);
  }
}

export function buildResumePDF(format: ResumePaperFormat = "a4"): {
  pdf: jsPDF;
  finalY: number;
  pageHeight: number;
  marginBottom: number;
} {
  const context = createPdfContext(format);

  writeHeader(context);
  writeExperience(context);
  writeSelectedWork(context);
  writeEducation(context);
  writeSkills(context);

  return {
    pdf: context.pdf,
    finalY: context.y,
    pageHeight: context.pageHeight,
    marginBottom: context.marginBottom,
  };
}

export async function generateResumePDF(
  format: ResumePaperFormat = "a4"
): Promise<Blob> {
  const { pdf } = buildResumePDF(format);
  return pdf.output("blob");
}

export async function downloadResumePDF(
  format: ResumePaperFormat = "a4"
): Promise<void> {
  const blob = await generateResumePDF(format);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download =
    format === "letter"
      ? "MaxwellYoung_Resume_US_Letter.pdf"
      : "MaxwellYoung_Resume.pdf";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
