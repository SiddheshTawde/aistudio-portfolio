import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { PROFILE } from '@/lib/resume-data';
import type { TailoredResumeData } from '@/lib/types';

const PAGE_WIDTH = 612; // US Letter width in pt
const PAGE_HEIGHT = 792; // US Letter height in pt

/**
 * Standard PDF Type1 fonts use WinAnsi encoding. Normalize typographic
 * punctuation so characters like en-dashes, arrows, and curly quotes always
 * render cleanly without encoding exceptions.
 */
function toWinAnsiSafe(input: string): string {
  return input
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/\u00B7/g, '|')
    .replace(/\u2192/g, '->')
    .replace(/\u2022/g, '-')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const safe = toWinAnsiSafe(text);
  if (!safe) return [];
  const words = safe.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Guard against single ultra-long token
      if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          const next = chunk + ch;
          if (font.widthOfTextAtSize(next, fontSize) > maxWidth && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk = next;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }

  if (current) lines.push(current);
  return lines;
}

interface LayoutPreset {
  marginX: number;
  marginTop: number;
  marginBottom: number;
  nameSize: number;
  subtitleSize: number;
  contactSize: number;
  sectionTitleSize: number;
  roleTitleSize: number;
  bodySize: number;
  lineHeightFactor: number;
  sectionGap: number;
  roleGap: number;
  bulletGap: number;
  maxBulletsPerRole: number[];
}

const LAYOUT_PRESETS: LayoutPreset[] = [
  {
    marginX: 38,
    marginTop: 34,
    marginBottom: 30,
    nameSize: 21,
    subtitleSize: 10,
    contactSize: 8.6,
    sectionTitleSize: 11.5,
    roleTitleSize: 9.6,
    bodySize: 9.0,
    lineHeightFactor: 1.28,
    sectionGap: 11,
    roleGap: 9,
    bulletGap: 2.5,
    maxBulletsPerRole: [6, 5, 5],
  },
  {
    marginX: 34,
    marginTop: 30,
    marginBottom: 26,
    nameSize: 19.5,
    subtitleSize: 9.5,
    contactSize: 8.2,
    sectionTitleSize: 10.8,
    roleTitleSize: 9.2,
    bodySize: 8.5,
    lineHeightFactor: 1.24,
    sectionGap: 9,
    roleGap: 7.5,
    bulletGap: 2.0,
    maxBulletsPerRole: [5, 4, 4],
  },
  {
    marginX: 30,
    marginTop: 26,
    marginBottom: 24,
    nameSize: 18.5,
    subtitleSize: 9.0,
    contactSize: 8.0,
    sectionTitleSize: 10.2,
    roleTitleSize: 8.8,
    bodySize: 8.1,
    lineHeightFactor: 1.2,
    sectionGap: 7.5,
    roleGap: 6,
    bulletGap: 1.6,
    maxBulletsPerRole: [5, 4, 3],
  },
  {
    marginX: 28,
    marginTop: 24,
    marginBottom: 22,
    nameSize: 17.5,
    subtitleSize: 8.8,
    contactSize: 7.8,
    sectionTitleSize: 9.8,
    roleTitleSize: 8.5,
    bodySize: 7.8,
    lineHeightFactor: 1.18,
    sectionGap: 6.5,
    roleGap: 5,
    bulletGap: 1.4,
    maxBulletsPerRole: [4, 3, 3],
  },
];

interface Fonts {
  serifBold: PDFFont;
  serifRegular: PDFFont;
  sansRegular: PDFFont;
  sansBold: PDFFont;
  sansOblique: PDFFont;
}

function measureResumeHeight(
  resume: TailoredResumeData,
  preset: LayoutPreset,
  fonts: Fonts
): number {
  const contentWidth = PAGE_WIDTH - preset.marginX * 2;
  const lineH = (size: number) => size * preset.lineHeightFactor;

  let height = preset.marginTop + preset.marginBottom;

  // Header
  height += preset.nameSize + 4;
  height += lineH(preset.subtitleSize) + 3;
  const contactLine = `${PROFILE.location}  |  ${PROFILE.phone}  |  ${PROFILE.email}  |  ${PROFILE.linkedinLabel}  |  ${PROFILE.githubLabel}`;
  const contactLines = wrapText(
    contactLine,
    fonts.sansRegular,
    preset.contactSize,
    contentWidth
  );
  height += contactLines.length * lineH(preset.contactSize) + 7;

  // Summary
  height += preset.sectionGap + preset.sectionTitleSize + 5;
  const summaryLines = wrapText(
    resume.summary,
    fonts.sansRegular,
    preset.bodySize,
    contentWidth
  );
  height += summaryLines.length * lineH(preset.bodySize);

  // Experience
  height += preset.sectionGap + preset.sectionTitleSize + 5;
  resume.experience.forEach((exp, idx) => {
    if (idx > 0) height += preset.roleGap;
    height += lineH(preset.roleTitleSize) + 1;
    height += lineH(preset.bodySize - 0.3) + 2;
    const cap = preset.maxBulletsPerRole[idx] ?? 3;
    const bullets = exp.bullets.slice(0, cap);
    bullets.forEach((bullet, bIdx) => {
      const lines = wrapText(
        bullet,
        fonts.sansRegular,
        preset.bodySize,
        contentWidth - 11
      );
      height += lines.length * lineH(preset.bodySize);
      if (bIdx < bullets.length - 1) height += preset.bulletGap;
    });
  });

  // Technical Skills
  height += preset.sectionGap + preset.sectionTitleSize + 5;
  resume.skills.forEach((skill, sIdx) => {
    const combined = `${skill.category}: ${skill.items.join(', ')}`;
    const lines = wrapText(
      combined,
      fonts.sansRegular,
      preset.bodySize,
      contentWidth
    );
    height += lines.length * lineH(preset.bodySize);
    if (sIdx < resume.skills.length - 1) height += 1.6;
  });

  // Education
  height += preset.sectionGap + preset.sectionTitleSize + 5;
  const eduText = `${PROFILE.education.degree}, ${PROFILE.education.institution} | ${PROFILE.education.period} | ${PROFILE.education.score}`;
  const eduLines = wrapText(
    eduText,
    fonts.sansRegular,
    preset.bodySize,
    contentWidth
  );
  height += eduLines.length * lineH(preset.bodySize);

  return height;
}

function drawSectionHeading(
  page: PDFPage,
  text: string,
  x: number,
  y: number,
  width: number,
  size: number,
  fonts: Fonts
): number {
  const ink = rgb(0.08, 0.08, 0.075);
  const rule = rgb(0.82, 0.81, 0.79);
  page.drawText(toWinAnsiSafe(text), {
    x,
    y: y - size,
    size,
    font: fonts.serifBold,
    color: ink,
  });
  const lineY = y - size - 3.5;
  page.drawLine({
    start: { x, y: lineY },
    end: { x: x + width, y: lineY },
    thickness: 0.6,
    color: rule,
  });
  return lineY - 5.5;
}

export async function generateOnePageResumePdf(
  resume: TailoredResumeData
): Promise<{
  bytes: Uint8Array;
  presetIndex: number;
  bulletsIncluded: number;
}> {
  const doc = await PDFDocument.create();
  doc.setTitle(`${PROFILE.name} - ${resume.targetRole} Resume`);
  doc.setAuthor(PROFILE.name);
  doc.setSubject(`Tailored one-page resume for ${resume.targetRole}`);

  const fonts: Fonts = {
    serifBold: await doc.embedFont(StandardFonts.TimesRomanBold),
    serifRegular: await doc.embedFont(StandardFonts.TimesRoman),
    sansRegular: await doc.embedFont(StandardFonts.Helvetica),
    sansBold: await doc.embedFont(StandardFonts.HelveticaBold),
    sansOblique: await doc.embedFont(StandardFonts.HelveticaOblique),
  };

  let chosenIndex = LAYOUT_PRESETS.length - 1;
  for (let i = 0; i < LAYOUT_PRESETS.length; i += 1) {
    if (measureResumeHeight(resume, LAYOUT_PRESETS[i], fonts) <= PAGE_HEIGHT) {
      chosenIndex = i;
      break;
    }
  }

  const preset = LAYOUT_PRESETS[chosenIndex];
  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const contentWidth = PAGE_WIDTH - preset.marginX * 2;
  const x = preset.marginX;
  let y = PAGE_HEIGHT - preset.marginTop;

  const ink = rgb(0.08, 0.08, 0.075);
  const bodyColor = rgb(0.16, 0.15, 0.14);
  const muted = rgb(0.36, 0.34, 0.32);
  const accent = rgb(0.11, 0.3, 0.72);
  const lineH = (size: number) => size * preset.lineHeightFactor;

  // Name
  page.drawText(toWinAnsiSafe(PROFILE.name), {
    x,
    y: y - preset.nameSize,
    size: preset.nameSize,
    font: fonts.serifBold,
    color: ink,
  });
  y -= preset.nameSize + 5;

  // Role subtitle
  page.drawText(toWinAnsiSafe(resume.headline), {
    x,
    y: y - preset.subtitleSize,
    size: preset.subtitleSize,
    font: fonts.sansBold,
    color: accent,
  });
  y -= lineH(preset.subtitleSize) + 2;

  // Contact line
  const contactLine = `${PROFILE.location}  |  ${PROFILE.phone}  |  ${PROFILE.email}  |  ${PROFILE.linkedinLabel}  |  ${PROFILE.githubLabel}`;
  const contactLines = wrapText(
    contactLine,
    fonts.sansRegular,
    preset.contactSize,
    contentWidth
  );
  for (const line of contactLines) {
    page.drawText(line, {
      x,
      y: y - preset.contactSize,
      size: preset.contactSize,
      font: fonts.sansRegular,
      color: muted,
    });
    y -= lineH(preset.contactSize);
  }
  y -= 5;

  page.drawLine({
    start: { x, y },
    end: { x: x + contentWidth, y },
    thickness: 1,
    color: ink,
  });

  // Summary
  y -= preset.sectionGap;
  y = drawSectionHeading(
    page,
    'Summary',
    x,
    y,
    contentWidth,
    preset.sectionTitleSize,
    fonts
  );
  const summaryLines = wrapText(
    resume.summary,
    fonts.sansRegular,
    preset.bodySize,
    contentWidth
  );
  for (const line of summaryLines) {
    page.drawText(line, {
      x,
      y: y - preset.bodySize,
      size: preset.bodySize,
      font: fonts.sansRegular,
      color: bodyColor,
    });
    y -= lineH(preset.bodySize);
  }

  // Experience
  y -= preset.sectionGap;
  y = drawSectionHeading(
    page,
    'Experience',
    x,
    y,
    contentWidth,
    preset.sectionTitleSize,
    fonts
  );

  let bulletsIncluded = 0;
  resume.experience.forEach((exp, idx) => {
    if (idx > 0) y -= preset.roleGap;
    if (y < preset.marginBottom + 26) return;

    const titleText = toWinAnsiSafe(`${exp.role}, ${exp.company}`);
    const periodText = toWinAnsiSafe(exp.period);
    const periodWidth = fonts.sansRegular.widthOfTextAtSize(
      periodText,
      preset.bodySize - 0.3
    );

    page.drawText(titleText, {
      x,
      y: y - preset.roleTitleSize,
      size: preset.roleTitleSize,
      font: fonts.sansBold,
      color: ink,
    });
    page.drawText(periodText, {
      x: x + contentWidth - periodWidth,
      y: y - preset.roleTitleSize,
      size: preset.bodySize - 0.3,
      font: fonts.sansRegular,
      color: muted,
    });
    y -= lineH(preset.roleTitleSize);

    const contextText = toWinAnsiSafe(`${exp.context} | ${exp.location}`);
    page.drawText(contextText, {
      x,
      y: y - (preset.bodySize - 0.3),
      size: preset.bodySize - 0.3,
      font: fonts.sansOblique,
      color: muted,
    });
    y -= lineH(preset.bodySize - 0.3) + 2;

    const cap = preset.maxBulletsPerRole[idx] ?? 3;
    const bullets = exp.bullets.slice(0, cap);

    bullets.forEach((bullet, bIdx) => {
      const lines = wrapText(
        bullet,
        fonts.sansRegular,
        preset.bodySize,
        contentWidth - 11
      );
      const needed = lines.length * lineH(preset.bodySize);
      if (y - needed < preset.marginBottom + 48) return;

      bulletsIncluded += 1;
      page.drawText('-', {
        x: x + 2,
        y: y - preset.bodySize,
        size: preset.bodySize,
        font: fonts.sansBold,
        color: muted,
      });

      for (const line of lines) {
        page.drawText(line, {
          x: x + 11,
          y: y - preset.bodySize,
          size: preset.bodySize,
          font: fonts.sansRegular,
          color: bodyColor,
        });
        y -= lineH(preset.bodySize);
      }
      if (bIdx < bullets.length - 1) y -= preset.bulletGap;
    });
  });

  // Technical Skills
  y -= preset.sectionGap;
  y = drawSectionHeading(
    page,
    'Technical Skills',
    x,
    y,
    contentWidth,
    preset.sectionTitleSize,
    fonts
  );
  resume.skills.forEach((skill, sIdx) => {
    const label = toWinAnsiSafe(`${skill.category}: `);
    const rest = toWinAnsiSafe(skill.items.join(', '));
    const lines = wrapText(
      `${label}${rest}`,
      fonts.sansRegular,
      preset.bodySize,
      contentWidth
    );
    if (y - lines.length * lineH(preset.bodySize) < preset.marginBottom + 20) {
      return;
    }

    lines.forEach((line, lIdx) => {
      if (lIdx === 0 && line.startsWith(label.trim())) {
        const labelText = label.trimEnd();
        const labelW = fonts.sansBold.widthOfTextAtSize(
          `${labelText} `,
          preset.bodySize
        );
        page.drawText(`${labelText} `, {
          x,
          y: y - preset.bodySize,
          size: preset.bodySize,
          font: fonts.sansBold,
          color: ink,
        });
        page.drawText(line.slice(labelText.length).trimStart(), {
          x: x + labelW,
          y: y - preset.bodySize,
          size: preset.bodySize,
          font: fonts.sansRegular,
          color: bodyColor,
        });
      } else {
        page.drawText(line, {
          x,
          y: y - preset.bodySize,
          size: preset.bodySize,
          font: fonts.sansRegular,
          color: bodyColor,
        });
      }
      y -= lineH(preset.bodySize);
    });
    if (sIdx < resume.skills.length - 1) y -= 1.6;
  });

  // Education
  y -= preset.sectionGap;
  y = drawSectionHeading(
    page,
    'Education',
    x,
    y,
    contentWidth,
    preset.sectionTitleSize,
    fonts
  );
  const eduPrefix = toWinAnsiSafe(`${PROFILE.education.degree}, `);
  const eduRest = toWinAnsiSafe(
    `${PROFILE.education.institution} | ${PROFILE.education.period} | ${PROFILE.education.score}`
  );
  const eduLines = wrapText(
    `${eduPrefix}${eduRest}`,
    fonts.sansRegular,
    preset.bodySize,
    contentWidth
  );
  eduLines.forEach((line, lIdx) => {
    if (lIdx === 0 && line.startsWith(eduPrefix.trim())) {
      const prefixW = fonts.sansBold.widthOfTextAtSize(
        eduPrefix,
        preset.bodySize
      );
      page.drawText(eduPrefix, {
        x,
        y: y - preset.bodySize,
        size: preset.bodySize,
        font: fonts.sansBold,
        color: ink,
      });
      page.drawText(line.slice(eduPrefix.length), {
        x: x + prefixW,
        y: y - preset.bodySize,
        size: preset.bodySize,
        font: fonts.sansRegular,
        color: bodyColor,
      });
    } else {
      page.drawText(line, {
        x,
        y: y - preset.bodySize,
        size: preset.bodySize,
        font: fonts.sansRegular,
        color: bodyColor,
      });
    }
    y -= lineH(preset.bodySize);
  });

  const bytes = await doc.save();
  return {
    bytes,
    presetIndex: chosenIndex,
    bulletsIncluded,
  };
}
