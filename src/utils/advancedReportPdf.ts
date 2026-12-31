import { jsPDF } from 'jspdf';
import type { AdvancedHealthReport, AdvancedMicronutrientRow, RecommendedFoodRow } from './advancedReport';

/**
 * Standard PDF Helvetica (WinAnsiEncoding) does not cover mathematical arrows,
 * dashes, superscripts, or Greek symbols reliably across every PDF viewer.
 * Normalize text so tables never render garbled glyphs.
 */
function pdfSafe(input: string | number | null | undefined): string {
  if (input === null || input === undefined) return 'Data unavailable';
  return String(input)
    .replace(/\u2013|\u2014/g, '-')
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201C|\u201D/g, '"')
    .replace(/\u2265/g, '>=')
    .replace(/\u2264/g, '<=')
    .replace(/\u00D7/g, 'x')
    .replace(/\u00F7/g, '/')
    .replace(/\u00B2/g, '2')
    .replace(/\u00B7/g, '|')
    .replace(/\u2248/g, '~')
    .replace(/\u03BC|\u00B5/g, 'mc')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function loadLogoAsPngDataUrl(path = '/nutricalc-icon.png'): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        const pad = 16;
        const scale = Math.min((size - pad * 2) / img.naturalWidth, (size - pad * 2) / img.naturalHeight);
        const drawW = img.naturalWidth * scale;
        const drawH = img.naturalHeight * scale;
        ctx.drawImage(img, (size - drawW) / 2, (size - drawH) / 2, drawW, drawH);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = path;
  });
}

interface TableColumn {
  label: string;
  width: number;
  align?: 'left' | 'right' | 'center';
}

export async function downloadAdvancedHealthReportPdf(report: AdvancedHealthReport): Promise<void> {
  const logoDataUrl = await loadLogoAsPngDataUrl('/nutricalc-icon.png');
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true });

  const pageWidth = doc.internal.pageSize.getWidth(); // 595.28
  const pageHeight = doc.internal.pageSize.getHeight(); // 841.89
  const margin = 38;
  const contentWidth = pageWidth - margin * 2;
  const footerReserve = 42;
  const maxContentY = pageHeight - footerReserve;

  const COLORS = {
    navy: [15, 23, 42] as const,
    emerald: [5, 150, 105] as const,
    emeraldLight: [236, 253, 245] as const,
    emeraldBorder: [167, 243, 208] as const,
    sky: [2, 132, 199] as const,
    amber: [217, 119, 6] as const,
    amberLight: [255, 251, 235] as const,
    slate900: [15, 23, 42] as const,
    slate700: [51, 65, 85] as const,
    slate500: [100, 116, 139] as const,
    slate200: [226, 232, 240] as const,
    slate100: [241, 245, 249] as const,
    slate50: [248, 250, 252] as const,
    white: [255, 255, 255] as const,
  };

  let y = 0;

  const drawContinuationHeader = () => {
    doc.setFillColor(...COLORS.navy);
    doc.rect(0, 0, pageWidth, 34, 'F');
    doc.setFillColor(...COLORS.emerald);
    doc.rect(0, 32, pageWidth, 2, 'F');
    if (logoDataUrl) {
      doc.setFillColor(...COLORS.white);
      doc.roundedRect(margin, 7, 20, 20, 3, 3, 'F');
      doc.addImage(logoDataUrl, 'PNG', margin + 1.5, 8.5, 17, 17);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.white);
    doc.text('NutriCalc  |  Advanced A-Z Personalized Health Report', margin + (logoDataUrl ? 28 : 0), 21);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(203, 213, 225);
    doc.text(pdfSafe(report.input.fullName), pageWidth - margin, 21, { align: 'right' });
    y = 52;
  };

  const startNewPage = () => {
    doc.addPage();
    drawContinuationHeader();
  };

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > maxContentY) {
      startNewPage();
    }
  };

  const drawSectionHeading = (num: string, title: string, subtitle?: string) => {
    ensureSpace(subtitle ? 48 : 34);
    y += 10;
    doc.setFillColor(...COLORS.emerald);
    doc.roundedRect(margin, y, 22, 18, 3, 3, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.white);
    doc.text(num, margin + 11, y + 12.2, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(...COLORS.slate900);
    doc.text(pdfSafe(title), margin + 30, y + 13);

    y += 22;
    doc.setDrawColor(...COLORS.slate200);
    doc.setLineWidth(0.7);
    doc.line(margin, y, pageWidth - margin, y);
    y += 8;

    if (subtitle) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(...COLORS.slate500);
      const wrapped = doc.splitTextToSize(pdfSafe(subtitle), contentWidth);
      doc.text(wrapped, margin, y + 2);
      y += wrapped.length * 10 + 4;
    }
  };

  const drawInfoBox = (title: string, lines: string[], bg: readonly [number, number, number], border: readonly [number, number, number], titleColor: readonly [number, number, number]) => {
    const padX = 10;
    const padY = 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    const wrappedBlocks = lines.map((line) => doc.splitTextToSize(pdfSafe(line), contentWidth - padX * 2));
    const totalLines = wrappedBlocks.reduce((acc, b) => acc + b.length, 0);
    const boxH = padY * 2 + 12 + totalLines * 10 + Math.max(0, lines.length - 1) * 2;
    ensureSpace(boxH + 6);
    doc.setFillColor(...bg);
    doc.setDrawColor(...border);
    doc.setLineWidth(0.6);
    doc.roundedRect(margin, y, contentWidth, boxH, 4, 4, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...titleColor);
    doc.text(pdfSafe(title), margin + padX, y + padY + 7);

    let cy = y + padY + 18;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(...COLORS.slate700);
    for (const block of wrappedBlocks) {
      doc.text(block, margin + padX, cy);
      cy += block.length * 10 + 2;
    }
    y += boxH + 8;
  };

  const drawTable = (
    columns: TableColumn[],
    rows: string[][],
    opts?: { fontSize?: number; headerFontSize?: number; lineHeight?: number; padY?: number; padX?: number }
  ) => {
    const fontSize = opts?.fontSize ?? 7.4;
    const headerFontSize = opts?.headerFontSize ?? 7.4;
    const lineHeight = opts?.lineHeight ?? 9.2;
    const padY = opts?.padY ?? 4.5;
    const padX = opts?.padX ?? 4.5;

    const renderHeader = () => {
      const headerH = 20;
      doc.setFillColor(...COLORS.navy);
      doc.rect(margin, y, contentWidth, headerH, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(headerFontSize);
      doc.setTextColor(...COLORS.white);
      let cx = margin;
      for (const col of columns) {
        const tx =
          col.align === 'right'
            ? cx + col.width - padX
            : col.align === 'center'
              ? cx + col.width / 2
              : cx + padX;
        doc.text(pdfSafe(col.label), tx, y + 12.8, { align: col.align ?? 'left' });
        cx += col.width;
      }
      y += headerH;
    };

    ensureSpace(44);
    renderHeader();

    rows.forEach((row, rIdx) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(fontSize);
      const cellLines = columns.map((col, cIdx) =>
        doc.splitTextToSize(pdfSafe(row[cIdx] ?? ''), Math.max(12, col.width - padX * 2))
      );
      const maxLines = Math.max(1, ...cellLines.map((l) => l.length));
      const rowH = maxLines * lineHeight + padY * 2;

      if (y + rowH > maxContentY) {
        startNewPage();
        renderHeader();
      }

      if (rIdx % 2 === 1) {
        doc.setFillColor(...COLORS.slate50);
        doc.rect(margin, y, contentWidth, rowH, 'F');
      }
      doc.setDrawColor(...COLORS.slate200);
      doc.setLineWidth(0.4);
      doc.line(margin, y + rowH, margin + contentWidth, y + rowH);

      let cx = margin;
      columns.forEach((col, cIdx) => {
        const lines = cellLines[cIdx];
        doc.setFont('helvetica', cIdx === 0 ? 'bold' : 'normal');
        doc.setFontSize(fontSize);
        if (cIdx === 0) {
          doc.setTextColor(COLORS.slate900[0], COLORS.slate900[1], COLORS.slate900[2]);
        } else {
          doc.setTextColor(COLORS.slate700[0], COLORS.slate700[1], COLORS.slate700[2]);
        }
        const tx =
          col.align === 'right'
            ? cx + col.width - padX
            : col.align === 'center'
              ? cx + col.width / 2
              : cx + padX;
        doc.text(lines, tx, y + padY + lineHeight - 1.5, { align: col.align ?? 'left' });
        cx += col.width;
      });

      y += rowH;
    });

    y += 10;
  };

  // =========================================================================
  // PAGE 1 — PREMIUM COVER / HEADER BAND & PROFILE SUMMARY
  // =========================================================================
  doc.setFillColor(...COLORS.navy);
  doc.rect(0, 0, pageWidth, 120, 'F');
  doc.setFillColor(...COLORS.emerald);
  doc.rect(0, 115, pageWidth, 5, 'F');

  if (logoDataUrl) {
    doc.setFillColor(...COLORS.white);
    doc.roundedRect(margin, 24, 52, 52, 8, 8, 'F');
    doc.addImage(logoDataUrl, 'PNG', margin + 4, 28, 44, 44);
  }

  const brandX = margin + (logoDataUrl ? 64 : 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...COLORS.white);
  doc.text('NutriCalc', brandX, 46);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(167, 243, 208);
  doc.text('ADVANCED A-Z PERSONALIZED HEALTH REPORT', brandX, 62);
  doc.setFontSize(8.2);
  doc.setTextColor(203, 213, 225);
  doc.text('Evidence-based Nutrition, Hydration, Fitness & Lifestyle Guidance', brandX, 75);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(203, 213, 225);
  doc.text('Report Generated', pageWidth - margin, 44, { align: 'right' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.white);
  doc.text(pdfSafe(report.generatedAt), pageWidth - margin, 58, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(167, 243, 208);
  doc.text(pdfSafe(report.standardLabel), pageWidth - margin, 72, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(226, 232, 240);
  doc.text(pdfSafe(`Prepared for: ${report.input.fullName}  |  Life Stage: ${report.lifeStageLabel}`), margin, 100);

  y = 136;

  // Six Personal Details Grid
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...COLORS.emerald);
  doc.text('PERSONAL PROFILE (6 INPUTS PROVIDED)', margin, y);
  y += 8;

  const profileFields = [
    ['Full Name', report.input.fullName],
    ['Age', `${report.input.age} years`],
    ['Biological Sex', report.input.sex === 'male' ? 'Male' : 'Female'],
    ['Height', `${report.input.heightCm} cm`],
    ['Current Weight', `${report.input.weightKg} kg`],
    ['Country', report.input.country],
  ];
  const cardGap = 8;
  const cardW = (contentWidth - cardGap * 2) / 3;
  const cardH = 34;

  profileFields.forEach(([label, val], idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const cx = margin + col * (cardW + cardGap);
    const cy = y + row * (cardH + 6);
    doc.setFillColor(...COLORS.slate50);
    doc.setDrawColor(...COLORS.slate200);
    doc.setLineWidth(0.5);
    doc.roundedRect(cx, cy, cardW, cardH, 4, 4, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    doc.setTextColor(...COLORS.slate500);
    doc.text(pdfSafe(label).toUpperCase(), cx + 8, cy + 12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...COLORS.slate900);
    doc.text(pdfSafe(val), cx + 8, cy + 25);
  });

  y += cardH * 2 + 18;

  // Headline KPI Strip (4 boxes)
  const kpiW = (contentWidth - cardGap * 3) / 4;
  const kpiH = 44;
  const kpis = [
    ['BMI (WHO)', `${report.body.bmi.toFixed(1)} kg/m2`, report.body.asianBmi ? `AI: ${report.body.asianBmi.category}` : report.body.bmiClassification],
    ['Sedentary TDEE', `${report.body.maintenanceTdee.toLocaleString()} kcal`, '1.2 x BMR baseline'],
    ['Protein RDA', `${report.nutrition.proteinGrams} g/day`, `${report.nutrition.proteinRdaPerKg} g/kg body wt`],
    ['Water AI (NASEM)', `${report.hydration.totalWaterLiters.toFixed(1)} L/day`, `${report.hydration.drinkingWaterLiters.toFixed(1)} L beverages`],
  ];
  kpis.forEach(([label, val, sub], idx) => {
    const cx = margin + idx * (kpiW + cardGap);
    doc.setFillColor(...COLORS.emeraldLight);
    doc.setDrawColor(...COLORS.emeraldBorder);
    doc.setLineWidth(0.6);
    doc.roundedRect(cx, y, kpiW, kpiH, 4, 4, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...COLORS.emerald);
    doc.text(pdfSafe(label).toUpperCase(), cx + 7, y + 11);
    doc.setFontSize(11.5);
    doc.setTextColor(...COLORS.slate900);
    doc.text(pdfSafe(val), cx + 7, y + 26);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.7);
    doc.setTextColor(...COLORS.slate500);
    doc.text(pdfSafe(sub).slice(0, 26), cx + 7, y + 37);
  });
  y += kpiH + 10;

  // Disclosure note about 6-input sedentary baseline
  drawInfoBox(
    'METHODOLOGY & PRIVACY DISCLOSURE',
    [
      `Because only six details are collected, maintenance calories and ICMR B-vitamin work tiers use a clearly disclosed sedentary baseline. Nutrient reference standard: ${report.countryMeta.standardLabel}. ${report.countryMeta.regionNote}`,
      'All calculations ran locally in your browser without sending personal health data to external servers.',
    ],
    COLORS.slate50,
    COLORS.slate200,
    COLORS.slate900
  );

  // =========================================================================
  // SECTION 1: BODY & WEIGHT ANALYSIS
  // =========================================================================
  drawSectionHeading('1', 'Body & Weight Analysis', 'Anthropometric screening & resting energy expenditure estimates');

  const bodyRows: string[][] = [
    ['WHO International BMI Standard', `${report.body.bmi.toFixed(1)} kg/m2`, report.body.bmiClassification],
    ...(report.body.asianBmi
      ? [[
          'Asian-Indian Consensus (Misra 2009)',
          report.body.asianBmi.rangeLabel,
          `${report.body.asianBmi.category} (separate screening standard)`,
        ]]
      : []),
    [
      'Healthy Weight Range (WHO Adult)',
      report.body.healthyRangeKg
        ? `${report.body.healthyRangeKg.minKg.toFixed(1)} - ${report.body.healthyRangeKg.maxKg.toFixed(1)} kg`
        : 'Chart required (< 18 yrs)',
      report.body.weightStatusNote,
    ],
    ['Basal Metabolic Rate (BMR)', `${report.body.bmr.toLocaleString()} kcal/day`, report.body.bmrNote],
    ['Maintenance Calories (Sedentary TDEE)', `${report.body.maintenanceTdee.toLocaleString()} kcal/day`, 'BMR x 1.2 sedentary baseline (activity not collected)'],
    ['Calories to Maintain Current Weight', `${report.body.caloriesToMaintain.toLocaleString()} kcal/day`, 'Approximate sedentary maintenance estimate'],
  ];

  if (report.body.idealWeightEquations) {
    const eq = report.body.idealWeightEquations;
    bodyRows.push([
      'Reference Weight Equations (Adult)',
      `Devine ${eq.devine} kg | Robinson ${eq.robinson} kg`,
      `Miller ${eq.miller} kg | Hamwi ${eq.hamwi} kg${eq.belowFiveFeet ? ' (note: height < 5 ft)' : ''}`,
    ]);
  }

  drawTable(
    [
      { label: 'Metric', width: 158 },
      { label: 'Result', width: 132 },
      { label: 'Clinical / Scientific Context', width: contentWidth - 290 },
    ],
    bodyRows,
    { fontSize: 7.5 }
  );

  if (report.body.asianBmiNote) {
    drawInfoBox('Regional Screening Note', [report.body.asianBmiNote], COLORS.amberLight, [252, 211, 77], COLORS.amber);
  }

  drawInfoBox('Healthy Weight Management Guidance', report.body.managementGuidance, COLORS.emeraldLight, COLORS.emeraldBorder, COLORS.emerald);

  // =========================================================================
  // SECTION 2: DAILY NUTRITION REQUIREMENTS
  // =========================================================================
  drawSectionHeading('2', 'Complete Daily Nutrition Requirements', `Daily macronutrients, fibre, sugar & sodium based on ${report.nutrition.calories.toLocaleString()} kcal/day sedentary estimate`);

  drawTable(
    [
      { label: 'Nutrient [Basis]', width: 122 },
      { label: 'Target', width: 64, align: 'right' },
      { label: 'Range / Threshold', width: 108 },
      { label: 'Methodology & Reference', width: contentWidth - 294 },
    ],
    report.nutrition.rows.map((r) => [
      `${r.label} [${r.basisType}]`,
      `${r.target} ${r.unit.replace('/day', '')}`,
      r.range,
      `${r.methodology} [${r.reference}]`,
    ]),
    { fontSize: 6.9, lineHeight: 8.6 }
  );

  drawInfoBox('Energy Sum Consistency Check', [report.nutrition.consistencyNote], COLORS.slate50, COLORS.slate200, COLORS.slate900);

  // =========================================================================
  // SECTION 3: ALL 13 VITAMINS
  // =========================================================================
  const buildMicroRows = (items: AdvancedMicronutrientRow[]): string[][] =>
    items.map((item) => {
      if (item.isUnavailable || !item.stageValue) {
        return [
          item.meta.name,
          'Data unavailable',
          '-',
          'Data unavailable',
          'Data unavailable',
          report.standardUsed === 'icmr_nin' ? 'ICMR-NIN 2020' : 'NASEM / NIH ODS',
        ];
      }
      const sv = item.stageValue;
      const ulText =
        sv.ul !== undefined
          ? `${sv.ul} ${item.meta.unit} [${item.ulClassification}${sv.ulNote ? `: ${sv.ulNote}` : ''}]`
          : 'None established';
      const targetStr = item.displayConversionNote && item.meta.key === 'vitamin_d'
        ? `${sv.target} ${item.meta.unit} (${Math.round((sv.target / 40) * 10) / 10} mcg) [${sv.refType}]`
        : `${sv.target} ${item.meta.unit} [${sv.refType}]`;
      return [
        `${item.meta.name} (${item.meta.unit})`,
        targetStr,
        sv.ear !== undefined ? `${sv.ear} ${item.meta.unit}` : 'Data unavailable',
        ulText,
        `${sv.ageCategory ?? report.lifeStageLabel}${sv.activityCategory ? ` | ${sv.activityCategory}` : ''}`,
        sv.sourceStandard,
      ];
    });

  drawSectionHeading(
    '3',
    `All 13 Vitamins (${report.micronutrientSummary.vitaminsAvailable}/${report.micronutrientSummary.vitaminsTotal} Established)`,
    `${report.standardLabel} | Life Stage: ${report.lifeStageLabel} | Missing values are shown explicitly as "Data unavailable" with no silent substitution.`
  );

  drawTable(
    [
      { label: 'Vitamin (Unit)', width: 96 },
      { label: 'Target [Type]', width: 82 },
      { label: 'EAR', width: 58 },
      { label: 'Upper Limit (UL & Basis)', width: 122 },
      { label: 'Category', width: 94 },
      { label: 'Standard', width: contentWidth - 452 },
    ],
    buildMicroRows(report.vitamins),
    { fontSize: 6.7, lineHeight: 8.3, padY: 3.8 }
  );

  // Vitamin Functions, Food Sources & Deficiency Summary
  drawTable(
    [
      { label: 'Vitamin', width: 78 },
      { label: 'Key Biological Function', width: 162 },
      { label: 'Example Food Sources', width: 126 },
      { label: 'Deficiency Note', width: contentWidth - 366 },
    ],
    report.vitamins.map((v) => [
      v.meta.name,
      v.meta.functions,
      v.meta.foodSourceExamples.join(', '),
      v.meta.deficiencyInfo,
    ]),
    { fontSize: 6.5, lineHeight: 8.1, padY: 3.4 }
  );

  // =========================================================================
  // SECTION 4: ALL 14 MINERALS
  // =========================================================================
  drawSectionHeading(
    '4',
    `All 14 Minerals (${report.micronutrientSummary.mineralsAvailable}/${report.micronutrientSummary.mineralsTotal} Established)`,
    `${report.standardLabel} | Distinguishes Total UL vs Supplemental-only UL (e.g., Magnesium 350 mg supplemental UL only) and Sodium CDRR.`
  );

  drawTable(
    [
      { label: 'Mineral (Unit)', width: 96 },
      { label: 'Target [Type]', width: 82 },
      { label: 'EAR', width: 58 },
      { label: 'Upper Limit (UL & Basis)', width: 122 },
      { label: 'Category', width: 94 },
      { label: 'Standard', width: contentWidth - 452 },
    ],
    buildMicroRows(report.minerals),
    { fontSize: 6.7, lineHeight: 8.3, padY: 3.8 }
  );

  drawTable(
    [
      { label: 'Mineral', width: 78 },
      { label: 'Key Biological Function', width: 162 },
      { label: 'Example Food Sources', width: 126 },
      { label: 'Deficiency / Caution Note', width: contentWidth - 366 },
    ],
    report.minerals.map((m) => [
      m.meta.name,
      m.meta.functions,
      m.meta.foodSourceExamples.join(', '),
      m.meta.deficiencyInfo,
    ]),
    { fontSize: 6.5, lineHeight: 8.1, padY: 3.4 }
  );

  drawInfoBox('Tolerable Upper Intake Level (UL) Disclosure', [report.ulDisclosureNote], COLORS.slate50, COLORS.slate200, COLORS.slate900);

  // =========================================================================
  // SECTION 5: DAILY WATER REQUIREMENTS
  // =========================================================================
  drawSectionHeading('5', 'Daily Water Requirements (NASEM / IOM 2005)', `Population Adequate Intakes (AIs) for ${report.hydration.lifeStageLabel} — NOT exact personal prescriptions`);

  drawTable(
    [
      { label: 'Hydration Component', width: 185 },
      { label: 'Litres / day', width: 80, align: 'right' },
      { label: 'Millilitres / day', width: 90, align: 'right' },
      { label: 'Context', width: contentWidth - 355 },
    ],
    [
      ['Total Daily Water AI', `${report.hydration.totalWaterLiters.toFixed(1)} L`, `${report.hydration.totalWaterMl.toLocaleString()} mL`, 'Official NASEM/IOM 2005 AI (beverages + food moisture)'],
      ['Total Beverages (Water + Drinks)', `${report.hydration.drinkingWaterLiters.toFixed(1)} L`, `${report.hydration.drinkingWaterMl.toLocaleString()} mL`, `~${report.hydration.glassesApprox250} cups (250 mL) incl. milk, tea, coffee, soup`],
      [`Observed Food Moisture (~${report.hydration.observedFoodPctApprox}%)`, `~${report.hydration.foodWaterLiters.toFixed(1)} L`, `~${report.hydration.foodWaterMl.toLocaleString()} mL`, 'Survey average, NOT a fixed personal 80/20 rule'],
    ],
    { fontSize: 7.4 }
  );

  drawTable(
    [
      { label: 'Suggested Time', width: 92 },
      { label: 'Occasion', width: contentWidth - 182 },
      { label: 'Amount (mL)', width: 90, align: 'right' },
    ],
    report.hydration.schedule.map((s) => [s.time, s.label, `${s.amountMl} mL`]),
    { fontSize: 7.3, padY: 3.6 }
  );

  drawInfoBox(
    'Hydration Notes',
    [report.hydration.methodologyNote, ...(report.hydration.ageNote ? [report.hydration.ageNote] : [])],
    COLORS.slate50,
    COLORS.slate200,
    COLORS.sky
  );

  // =========================================================================
  // SECTION 6: DAILY STEPS & WHO PHYSICAL ACTIVITY
  // =========================================================================
  drawSectionHeading('6', 'Daily Steps & Walking (WHO Guidelines)', report.activity.ageBracket);

  drawTable(
    [
      { label: 'Guidance Domain', width: 150 },
      { label: 'Evidence-Based Recommendation', width: contentWidth - 150 },
    ],
    [
      [`${report.activity.stepsLabel}`, `${report.activity.stepsRangeText}. ${report.activity.stepsNote}`],
      ['Walking Duration', report.activity.walkingDurationText],
      ['WHO Official Weekly Aerobic Target', report.activity.weeklyAerobicTarget],
      ['WHO Vigorous Equivalent', report.activity.vigorousMinutesText],
      ['WHO Strength Training', report.activity.strengthGuidance],
      ['Flexibility & Recovery', `${report.activity.flexibilityGuidance} ${report.activity.recoveryGuidance}`],
    ],
    { fontSize: 7.3 }
  );

  // =========================================================================
  // SECTION 7: PERSONALIZED 7-DAY WEEKLY EXERCISE PLAN
  // =========================================================================
  drawSectionHeading('7', 'Personalized Weekly Exercise Plan', `General beginner-friendly guidance (NOT a medical prescription) — ${report.activity.ageBracket}`);

  drawTable(
    [
      { label: 'Day', width: 62 },
      { label: 'Focus', width: 102 },
      { label: 'Suggested Activity', width: 162 },
      { label: 'Duration', width: 72 },
      { label: 'Intensity', width: 58 },
      { label: 'Safety Tip', width: contentWidth - 456 },
    ],
    report.weeklyPlan.map((d) => [d.day, d.focus, d.activity, d.duration, d.intensity, d.safetyTip]),
    { fontSize: 6.7, lineHeight: 8.2, padY: 3.6 }
  );

  drawInfoBox('Exercise Safety Precautions', report.exerciseSafetyWarnings, COLORS.amberLight, [252, 211, 77], COLORS.amber);

  // =========================================================================
  // SECTION 8: FOOD RECOMMENDATIONS (EXISTING FOOD DATABASE)
  // =========================================================================
  const buildFoodRows = (list: RecommendedFoodRow[]): string[][] =>
    list.map((r) => {
      const microStr =
        r.verifiedMicros.length > 0
          ? r.verifiedMicros
              .slice(0, 6)
              .map((m) => `${m.shortName}: ${m.value}${m.unit}`)
              .join(', ')
          : 'Data unavailable';
      return [
        `${r.food.name} (${r.regionTag})`,
        r.food.servingLabel,
        `${r.food.calories}`,
        `${r.food.protein}g`,
        `${r.food.carbs}g`,
        `${r.food.fat}g`,
        `${r.food.fiber}g`,
        microStr,
      ];
    });

  drawSectionHeading('8', 'Food Recommendations (Existing NutriCalc Database)', report.foods.disclaimer);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.emerald);
  ensureSpace(28);
  doc.text('A. Vegetarian Options (Tamil Nadu / South Indian, North Indian & International)', margin, y + 6);
  y += 12;

  drawTable(
    [
      { label: 'Food & Region', width: 132 },
      { label: 'Serving', width: 68 },
      { label: 'kcal', width: 34, align: 'right' },
      { label: 'Pro', width: 34, align: 'right' },
      { label: 'Carb', width: 34, align: 'right' },
      { label: 'Fat', width: 32, align: 'right' },
      { label: 'Fiber', width: 34, align: 'right' },
      { label: 'Verified Micros / Serving', width: contentWidth - 368 },
    ],
    buildFoodRows(report.foods.vegetarian),
    { fontSize: 6.4, lineHeight: 7.9, padY: 3.2, padX: 3.2 }
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.slate900);
  ensureSpace(28);
  doc.text('B. Non-Vegetarian Options (Eggs, Poultry, Fish & North Indian)', margin, y + 6);
  y += 12;

  drawTable(
    [
      { label: 'Food & Region', width: 132 },
      { label: 'Serving', width: 68 },
      { label: 'kcal', width: 34, align: 'right' },
      { label: 'Pro', width: 34, align: 'right' },
      { label: 'Carb', width: 34, align: 'right' },
      { label: 'Fat', width: 32, align: 'right' },
      { label: 'Fiber', width: 34, align: 'right' },
      { label: 'Verified Micros / Serving', width: contentWidth - 368 },
    ],
    buildFoodRows(report.foods.nonVegetarian),
    { fontSize: 6.4, lineHeight: 7.9, padY: 3.2, padX: 3.2 }
  );

  // =========================================================================
  // SECTION 9: SCIENTIFIC REFERENCES & DISCLAIMER
  // =========================================================================
  drawSectionHeading('9', 'Scientific References & Source Links', 'Official agencies, peer-reviewed studies & reference standards used in this report');

  drawTable(
    [
      { label: 'Organization', width: 122 },
      { label: 'Publication / Guideline', width: 185 },
      { label: 'Year', width: 52, align: 'center' },
      { label: 'Official URL', width: contentWidth - 359 },
    ],
    report.references.map((r) => [r.organization, `${r.title} (${r.scope})`, r.year, r.url]),
    { fontSize: 6.4, lineHeight: 7.9, padY: 3.5 }
  );

  drawInfoBox('IMPORTANT HEALTH DISCLAIMER', [report.disclaimer], COLORS.slate50, COLORS.slate200, COLORS.slate900);

  // =========================================================================
  // RUNNING FOOTER WITH PAGE NUMBERS ON EVERY PAGE
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...COLORS.slate200);
    doc.setLineWidth(0.5);
    doc.line(margin, pageHeight - 28, pageWidth - margin, pageHeight - 28);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(...COLORS.slate500);
    doc.text('Generated by NutriCalc | nutricalc-self.vercel.app', margin, pageHeight - 15);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 15, { align: 'right' });
  }

  const safeFileName = report.input.fullName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'user';
  doc.save(`nutricalc-advanced-health-report-${safeFileName}-${report.generatedDateIso}.pdf`);
}
