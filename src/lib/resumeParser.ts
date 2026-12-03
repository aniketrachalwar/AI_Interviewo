import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

export interface ParsedResume {
  text: string;
  pageCount: number;
  fileName: string;
}

/**
 * Extracts text from a PDF file completely client-side (zero server upload / ₹0 storage).
 */
export async function extractTextFromPDF(file: File): Promise<ParsedResume> {
  if (!file) {
    throw new Error('No file provided.');
  }

  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    throw new Error('Please upload a valid PDF file.');
  }

  const maxSizeBytes = 5 * 1024 * 1024; // 5 MB safety limit
  if (file.size > maxSizeBytes) {
    throw new Error('PDF file must be under 5 MB.');
  }

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pageTexts: string[] = [];
  const pagesToRead = Math.min(pdf.numPages, 6); // Read up to 6 pages max

  for (let pageNum = 1; pageNum <= pagesToRead; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    pageTexts.push(strings.join(' '));
  }

  const combined = pageTexts
    .join('\n\n')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 6000);

  if (!combined || combined.length < 20) {
    throw new Error('Could not read text from this PDF (it may be a scanned image). Try a text-based PDF or paste your background directly.');
  }

  return {
    text: combined,
    pageCount: pdf.numPages,
    fileName: file.name
  };
}
