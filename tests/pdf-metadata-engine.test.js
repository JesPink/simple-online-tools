import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import {
  applyPdfMetadata, clearPdfMetadata, hasPdfSignature, pdfDownloadName, removeXmpMetadata,
  readPdfMetadata, validatePdfBatch, validatePdfFile
} from '../src/tools/pdf-metadata-editor/engine.js';

test('reads all standard document information fields and page count', async () => {
  const doc = await PDFDocument.create();
  doc.addPage();
  doc.setTitle('A title');
  doc.setAuthor('An author');
  doc.setSubject('A subject');
  doc.setKeywords(['alpha', 'beta']);
  doc.setCreator('Test creator');
  doc.setProducer('Test producer');
  doc.setCreationDate(new Date('2025-01-02T03:04:05Z'));
  doc.setModificationDate(new Date('2025-02-03T04:05:06Z'));
  const metadata = readPdfMetadata(doc, 1234);
  assert.equal(metadata.title, 'A title');
  assert.equal(metadata.author, 'An author');
  assert.equal(metadata.subject, 'A subject');
  assert.equal(metadata.keywords, 'alpha beta');
  assert.equal(metadata.creator, 'Test creator');
  assert.equal(metadata.producer, 'Test producer');
  assert.equal(metadata.creationDate, '2025-01-02T03:04:05.000Z');
  assert.equal(metadata.modificationDate, '2025-02-03T04:05:06.000Z');
  assert.equal(metadata.pageCount, 1);
  assert.equal(metadata.fileSize, 1234);
  assert.equal(metadata.presentCount, 8);
});

test('edits supported fields including producer and dates', async () => {
  const doc = await PDFDocument.create();
  applyPdfMetadata(doc, {
    title: 'Updated title', author: 'Updated author', subject: 'Updated subject',
    keywords: 'one, two; three', creator: 'Editor', producer: 'Tool',
    creationDate: '2024-04-05T06:07', modificationDate: '2025-05-06T07:08'
  });
  const bytes = await doc.save({ updateMetadata: false });
  const reopened = await PDFDocument.load(bytes, { updateMetadata: false });
  const metadata = readPdfMetadata(reopened);
  assert.equal(metadata.title, 'Updated title');
  assert.equal(metadata.author, 'Updated author');
  assert.equal(metadata.keywords, 'one two three');
  assert.equal(metadata.producer, 'Tool');
  assert.ok(metadata.creationDate);
  assert.ok(metadata.modificationDate);
});

test('clears standard information fields and the XMP catalog reference', async () => {
  const doc = await PDFDocument.create();
  doc.setTitle('Private title');
  doc.setAuthor('Private author');
  doc.setCreationDate(new Date());
  clearPdfMetadata(doc);
  const reopened = await PDFDocument.load(await doc.save({ updateMetadata: false }), { updateMetadata: false });
  const metadata = readPdfMetadata(reopened);
  assert.equal(metadata.presentCount, 0);
  assert.equal(metadata.title, '');
  assert.equal(metadata.author, '');
  assert.equal(metadata.creationDate, '');
});

test('recognizes PDF signatures and rejects other files', () => {
  assert.equal(hasPdfSignature(new TextEncoder().encode('%PDF-1.7\n')), true);
  assert.equal(hasPdfSignature(new TextEncoder().encode('<html>')), false);
  assert.match(validatePdfFile({ name: 'bad.txt', size: 10 }), /\.pdf/);
  assert.match(validatePdfFile({ name: 'empty.pdf', size: 0 }), /empty/);
  assert.match(validatePdfFile({ name: 'large.pdf', size: 60 * 1024 * 1024 }), /50 MB/);
});

test('creates safe output names', () => {
  assert.equal(pdfDownloadName('My private file.pdf'), 'My-private-file-metadata-edited.pdf');
});

test('enforces combined file-count and memory limits for a PDF batch', () => {
  assert.equal(validatePdfBatch([{ size: 40 * 1024 * 1024 }]), null);
  assert.match(validatePdfBatch([{ size: 60 * 1024 * 1024 }, { size: 50 * 1024 * 1024 }]), /100 MB/);
  assert.match(validatePdfBatch(Array.from({ length: 10 }, () => ({ size: 1 })), [{ size: 1 }]), /up to 10/);
});

test('removes the XMP metadata object as well as its catalog reference', async () => {
  const doc = await PDFDocument.create();
  const metadataRef = doc.context.nextRef();
  doc.context.assign(metadataRef, doc.context.obj({ Type: 'Metadata', Subtype: 'XML' }));
  doc.catalog.set((await import('pdf-lib')).PDFName.of('Metadata'), metadataRef);
  assert.equal(doc.context.enumerateIndirectObjects().some(([ref]) => ref === metadataRef), true);
  removeXmpMetadata(doc);
  assert.equal(doc.catalog.get((await import('pdf-lib')).PDFName.of('Metadata')), undefined);
  assert.equal(doc.context.enumerateIndirectObjects().some(([ref]) => ref === metadataRef), false);
});

test('blank editable fields are removed from the PDF Info dictionary', async () => {
  const doc = await PDFDocument.create();
  doc.setTitle('Old title');
  doc.setAuthor('Old author');
  doc.setCreator('Old creator');
  applyPdfMetadata(doc, {
    title: '', author: '', subject: '', keywords: '', creator: '', producer: '',
    creationDate: '', modificationDate: ''
  });
  const infoRef = doc.context.trailerInfo.Info;
  const info = doc.context.lookup(infoRef, (await import('pdf-lib')).PDFDict);
  for (const key of ['Title', 'Author', 'Subject', 'Keywords', 'Creator', 'Producer', 'CreationDate', 'ModDate']) {
    assert.equal(info.has((await import('pdf-lib')).PDFName.of(key)), false);
  }
});

test('rejects invalid dates without partially changing the document', async () => {
  const doc = await PDFDocument.create();
  doc.setTitle('Original title');
  assert.throws(() => applyPdfMetadata(doc, {
    title: 'Partially changed title', author: 'New author', creationDate: 'not-a-date'
  }), /valid creation date/);
  assert.equal(doc.getTitle(), 'Original title');
  assert.equal(doc.getAuthor() || '', '');
});
