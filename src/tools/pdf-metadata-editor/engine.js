import { PDFDict, PDFName, PDFRef } from 'pdf-lib';

export const MAX_PDF_SIZE = 50 * 1024 * 1024;
export const MAX_PDF_FILES = 10;
export const MAX_TOTAL_PDF_SIZE = 100 * 1024 * 1024;
export const METADATA_FIELDS = [
  ['title', 'Title', 'Title'],
  ['author', 'Author', 'Author'],
  ['subject', 'Subject', 'Subject'],
  ['keywords', 'Keywords', 'Keywords'],
  ['creator', 'Creator', 'Creator'],
  ['producer', 'Producer', 'Producer'],
  ['creationDate', 'Creation date', 'CreationDate'],
  ['modificationDate', 'Modification date', 'ModDate']
];

export function validatePdfFile(file) {
  if (!file) return 'Choose a PDF file first.';
  if (!/\.pdf$/i.test(file.name || '')) return 'The selected file must have a .pdf extension.';
  if (!Number.isFinite(file.size) || file.size <= 0) return 'The selected PDF is empty.';
  if (file.size > MAX_PDF_SIZE) return 'Each PDF must be 50 MB or smaller.';
  return null;
}

export function validatePdfBatch(files, existingFiles = []) {
  const incoming = Array.from(files || []);
  if (existingFiles.length + incoming.length > MAX_PDF_FILES) {
    return `You can load up to ${MAX_PDF_FILES} PDFs at a time.`;
  }
  const totalBytes = [...existingFiles, ...incoming].reduce((sum, file) => sum + (Number(file.size) || 0), 0);
  if (totalBytes > MAX_TOTAL_PDF_SIZE) return 'The combined PDF size must be 100 MB or smaller.';
  return null;
}

export function hasPdfSignature(bytes) {
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const signature = new TextDecoder('latin1').decode(data.subarray(0, Math.min(data.length, 1024)));
  return signature.startsWith('%PDF-') || signature.includes('\n%PDF-') || signature.includes('\r%PDF-');
}

export function readPdfMetadata(doc, fileSize = 0) {
  const dateToIso = value => value instanceof Date && !Number.isNaN(value.getTime()) ? value.toISOString() : '';
  const metadata = {
    title: doc.getTitle() || '',
    author: doc.getAuthor() || '',
    subject: doc.getSubject() || '',
    keywords: (doc.getKeywords() || []).toString(),
    creator: doc.getCreator() || '',
    producer: doc.getProducer() || '',
    creationDate: dateToIso(doc.getCreationDate()),
    modificationDate: dateToIso(doc.getModificationDate()),
    pageCount: doc.getPageCount(),
    fileSize
  };
  metadata.presentCount = METADATA_FIELDS.filter(([key]) => Boolean(metadata[key] && String(metadata[key]).trim())).length;
  metadata.hasXmpPacket = Boolean(doc.catalog?.get(PDFName.of('Metadata')));
  return metadata;
}

export function removeXmpMetadata(doc) {
  const key = PDFName.of('Metadata');
  const metadataRef = doc.catalog?.get(key);
  if (metadataRef instanceof PDFRef) doc.context.delete(metadataRef);
  doc.catalog?.delete(key);
}

function deleteInfoField(doc, key) {
  const infoRef = doc.context.trailerInfo.Info;
  if (infoRef) doc.context.lookup(infoRef, PDFDict).delete(PDFName.of(key));
}

export function applyPdfMetadata(doc, values) {
  const text = key => String(values[key] ?? '').trim();
  const parsedDates = new Map();
  for (const [key] of [['creationDate'], ['modificationDate']]) {
    const raw = text(key);
    if (!raw) {
      parsedDates.set(key, null);
      continue;
    }
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) throw new Error(`Enter a valid ${key === 'creationDate' ? 'creation' : 'modification'} date.`);
    parsedDates.set(key, parsed);
  }

  // Validate every date before changing any document objects.
  removeXmpMetadata(doc);
  for (const [key, infoKey, setter] of [
    ['title', 'Title', 'setTitle'],
    ['author', 'Author', 'setAuthor'],
    ['subject', 'Subject', 'setSubject'],
    ['keywords', 'Keywords', 'setKeywords'],
    ['creator', 'Creator', 'setCreator'],
    ['producer', 'Producer', 'setProducer']
  ]) {
    const value = text(key);
    if (!value) deleteInfoField(doc, infoKey);
    else if (key === 'keywords') doc.setKeywords(value.split(/[;,]/).map(item => item.trim()).filter(Boolean));
    else doc[setter](value);
  }

  for (const [key, setter] of [['creationDate', 'setCreationDate'], ['modificationDate', 'setModificationDate']]) {
    const value = parsedDates.get(key);
    if (value) doc[setter](value);
    else deleteInfoField(doc, key === 'creationDate' ? 'CreationDate' : 'ModDate');
  }
}

export function clearPdfMetadata(doc) {
  const infoRef = doc.context.trailerInfo.Info;
  if (infoRef) {
    const info = doc.context.lookup(infoRef, PDFDict);
    for (const [, , key] of METADATA_FIELDS) info.delete(PDFName.of(key));
  }
  removeXmpMetadata(doc);
}

export function pdfDownloadName(originalName) {
  const base = String(originalName || 'document.pdf').replace(/\.pdf$/i, '').replace(/[^a-z0-9._-]+/gi, '-').replace(/^-+|-+$/g, '') || 'document';
  return `${base}-metadata-edited.pdf`;
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}
