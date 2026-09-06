import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

/** Escapes a value for one CSV cell: wraps in quotes and doubles any
 * internal quotes if the value contains a comma, quote, or newline --
 * anything else is left bare for readability when opened in a text
 * editor, not just Excel/Sheets. */
function csvCell(value: string | number): string {
  const s = String(value);
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const lines = [headers.map(csvCell).join(","), ...rows.map((r) => r.map(csvCell).join(","))];
  // Leading BOM so Excel (not just browsers) correctly detects UTF-8
  // instead of misreading currency symbols/accents as Latin-1 garbage.
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export type PdfSection = {
  heading: string;
  headers: string[];
  rows: (string | number)[][];
};

export function downloadPdf(filename: string, title: string, sections: PdfSection[]) {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt" });
  const marginX = 40;
  let cursorY = 48;

  doc.setFontSize(16);
  doc.text(title, marginX, cursorY);
  cursorY += 12;
  doc.setFontSize(9);
  doc.setTextColor(120);
  doc.text(`Generated ${new Date().toLocaleString()}`, marginX, cursorY + 12);
  doc.setTextColor(0);
  cursorY += 28;

  for (const section of sections) {
    if (cursorY > doc.internal.pageSize.getHeight() - 100) {
      doc.addPage();
      cursorY = 48;
    }
    doc.setFontSize(12);
    doc.text(section.heading, marginX, cursorY);
    cursorY += 8;

    autoTable(doc, {
      startY: cursorY,
      head: [section.headers],
      body: section.rows.map((r) => r.map(String)),
      margin: { left: marginX, right: marginX },
      styles: { fontSize: 8, cellPadding: 4 },
      headStyles: { fillColor: [148, 20, 34] }, // brand primary red
      didDrawPage: () => {
        cursorY = 48;
      },
    });

    // jspdf-autotable tracks the final Y position on the doc instance
    const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
    cursorY = finalY + 24;
  }

  doc.save(filename.endsWith(".pdf") ? filename : `${filename}.pdf`);
}
