import { jsPDF } from 'jspdf';
import Papa from 'papaparse';

export function exportToCsv(filename: string, rows: Array<Record<string, string | number | boolean | null | undefined>>): void {
  const csv = Papa.unparse(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface PdfReportOptions {
  title: string;
  subtitle?: string;
  inputs?: Array<{ label: string; value: string }>;
  results: Array<{ label: string; value: string; note?: string }>;
  formulaNote?: string;
  disclaimer?: string;
  filename: string;
}

export function exportReportPdf(options: PdfReportOptions): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;
  let y = 52;

  // Header band
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 86, 'F');
  doc.setFillColor(5, 150, 105);
  doc.rect(0, 82, pageWidth, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('NutriCalc', margin, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(203, 213, 225);
  doc.text('Understand Your Body. Transform Your Health.', margin, 60);

  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth - margin, 42, { align: 'right' });

  y = 122;

  // Report title
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(options.title, margin, y);
  y += 18;

  if (options.subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(71, 85, 105);
    doc.text(options.subtitle, margin, y);
    y += 22;
  }

  // Inputs section
  if (options.inputs && options.inputs.length > 0) {
    y += 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(5, 150, 105);
    doc.text('User-Entered Measurements', margin, y);
    y += 8;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageWidth - margin, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    options.inputs.forEach((item) => {
      if (y > 740) {
        doc.addPage();
        y = 56;
      }
      doc.setTextColor(71, 85, 105);
      doc.text(item.label, margin, y);
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.text(String(item.value), pageWidth - margin, y, { align: 'right' });
      doc.setFont('helvetica', 'normal');
      y += 18;
    });
    y += 12;
  }

  // Results section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(5, 150, 105);
  doc.text('Calculated Results', margin, y);
  y += 8;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 16;

  options.results.forEach((item) => {
    if (y > 740) {
      doc.addPage();
      y = 56;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(item.label, margin, y);
    doc.setTextColor(5, 150, 105);
    doc.text(String(item.value), pageWidth - margin, y, { align: 'right' });
    y += 14;
    if (item.note) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(100, 116, 139);
      const wrapped = doc.splitTextToSize(item.note, pageWidth - margin * 2);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 11 + 4;
    }
    y += 6;
  });

  if (options.formulaNote) {
    y += 10;
    if (y > 720) {
      doc.addPage();
      y = 56;
    }
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    const wrappedFormula = doc.splitTextToSize(options.formulaNote, pageWidth - margin * 2 - 24);
    const boxH = wrappedFormula.length * 12 + 28;
    doc.roundedRect(margin, y, pageWidth - margin * 2, boxH, 4, 4, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('Formula & Methodology', margin + 12, y + 16);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(71, 85, 105);
    doc.text(wrappedFormula, margin + 12, y + 30);
    y += boxH + 16;
  }

  // Footer disclaimer
  const disclaimerText =
    options.disclaimer ||
    'Health Disclaimer: NutriCalc provides educational estimates based on standard scientific equations and publicly referenced nutrition values. It is not medical advice, diagnosis, or treatment. Consult a qualified physician or registered dietitian before making major dietary or exercise changes.';
  const footerY = Math.max(y + 12, 748);
  if (footerY < 800) {
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, footerY - 12, pageWidth - margin, footerY - 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    const wrappedDisclaimer = doc.splitTextToSize(disclaimerText, pageWidth - margin * 2);
    doc.text(wrappedDisclaimer, margin, footerY);
  }

  doc.save(options.filename.endsWith('.pdf') ? options.filename : `${options.filename}.pdf`);
}
