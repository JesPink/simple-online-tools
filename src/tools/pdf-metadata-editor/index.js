import { PDFDocument } from 'pdf-lib';
import {
  MAX_PDF_FILES, MAX_PDF_SIZE, MAX_TOTAL_PDF_SIZE, applyPdfMetadata, clearPdfMetadata,
  escapeHtml, hasPdfSignature, pdfDownloadName, readPdfMetadata, validatePdfBatch, validatePdfFile
} from './engine.js';

const FIELD_DEFINITIONS = [
  ['title', 'Title', 'text'],
  ['author', 'Author', 'text'],
  ['subject', 'Subject', 'text'],
  ['keywords', 'Keywords', 'text'],
  ['creator', 'Creator', 'text'],
  ['producer', 'Producer', 'text'],
  ['creationDate', 'Creation date', 'datetime-local'],
  ['modificationDate', 'Modification date', 'datetime-local']
];

export function render() {
  return `
    <div class="pdf-metadata-editor-tool">
      <div class="tool-container">
      <div class="tool-interface pdf-workspace" aria-label="PDF metadata editor">
        <div class="tool-main">
        <div class="pdf-upload-panel">
          <div class="section-title">Upload PDF files</div>
          <label class="pdf-upload-area" id="upload-area" for="file-input">
            <span class="pdf-upload-icon" aria-hidden="true">📄</span>
            <strong>Drop PDF files here or browse</strong>
            <span>View, edit, or clear document properties locally</span>
            <span class="pdf-upload-limit">Up to ${MAX_PDF_FILES} PDFs · ${MAX_PDF_SIZE / 1024 / 1024} MB per file · ${MAX_TOTAL_PDF_SIZE / 1024 / 1024} MB total</span>
          </label>
          <input id="file-input" type="file" accept=".pdf,application/pdf" multiple />
          <p class="pdf-privacy-note"><strong>Private by design:</strong> PDF files are processed in this browser. They are not sent to a PDF-processing server.</p>
        </div>

        <div class="pdf-status" id="pdf-status" role="status" aria-live="polite">Choose a PDF to inspect its document properties.</div>

          <aside class="pdf-file-panel" aria-label="Loaded PDF files">
            <div class="pdf-panel-heading">
              <h2>Your PDFs</h2>
              <span id="pdf-file-count">0 files</span>
            </div>
            <div id="pdf-file-list" class="pdf-file-list">
              <p class="pdf-empty-state">Your selected files will appear here.</p>
            </div>
          </aside>
        </div>

          <section class="tool-results pdf-detail-panel" aria-label="Selected PDF details">
            <div id="pdf-empty-detail" class="pdf-empty-state">Select a PDF to view its metadata.</div>
            <div id="pdf-detail" hidden>
              <div class="pdf-panel-heading">
                <div>
                  <h2 id="pdf-active-name">PDF properties</h2>
                  <p id="pdf-active-summary" class="pdf-muted"></p>
                </div>
                <span id="pdf-change-state" class="pdf-change-state">Original</span>
              </div>
              <div class="pdf-action-row">
                <button class="btn btn-primary" type="button" id="pdf-edit-toggle">Edit properties</button>
                <button class="btn btn-secondary" type="button" id="pdf-clear-one">Clear this PDF</button>
                <button class="btn btn-secondary" type="button" id="pdf-clear-all">Clear metadata from all PDFs</button>
                <button class="btn btn-secondary" type="button" id="pdf-download-one" disabled>Download PDF</button>
              </div>
              <div id="pdf-metadata-display" class="pdf-metadata-grid"></div>
              <div id="pdf-xmp-note" class="pdf-xmp-note" hidden></div>
              <form id="pdf-edit-form" class="pdf-edit-form" hidden>
                <h3>Edit document properties</h3>
                <p class="pdf-muted">Leave a date blank to remove that date field. Separate keywords with commas or semicolons.</p>
                <div class="pdf-fields-grid" id="pdf-fields-grid"></div>
                <div class="pdf-action-row">
                  <button class="btn btn-primary" type="submit" id="pdf-save-one">Save changes to this PDF</button>
                  <button class="btn btn-secondary" type="button" id="pdf-apply-all">Apply these properties to all PDFs</button>
                  <button class="btn btn-secondary" type="button" id="pdf-cancel-edit">Cancel</button>
                </div>
              </form>
            </div>
          </section>
      </div>
      </div>

      <div class="seo-content">
        <h2>Free PDF Metadata Editor, Viewer, and Remover</h2>
        <p>View PDF metadata online, change document properties, or clear supported metadata fields before sharing a file. This free PDF metadata editor works in your browser and supports the standard PDF document information fields: title, author, subject, keywords, creator, producer, creation date, and modification date.</p>
        <p>Select one or more PDF files to inspect their properties. Edit the selected PDF, apply the same property values to every loaded PDF, clear supported metadata, and download each modified file. Processing stays on your device; the selected PDF files are not uploaded to our processing servers.</p>
        <h2>How to View PDF Properties Online</h2>
        <ol>
          <li>Choose or drop one or more PDF files into the upload area.</li>
          <li>Select a file in the list to view its title, author, subject, keywords, creator, producer, dates, page count, and file size.</li>
          <li>Choose Edit properties to change supported document information, including the producer and date fields.</li>
          <li>Choose Clear metadata to remove the standard document-information fields and the catalog's XMP metadata reference where present.</li>
          <li>Download the modified PDF and inspect it again in a separate PDF reader before sharing.</li>
        </ol>
        <h2>Change PDF Metadata and Document Properties</h2>
        <p>Use the editor to change a PDF title in its properties, update the author or subject, add searchable keywords, or change the creator and producer values. Creation and modification dates can also be edited or cleared. Applying properties to all loaded PDFs is useful when preparing a group of documents with consistent document information.</p>
        <h2>Remove or Clear PDF Metadata</h2>
        <p>The clear action removes the standard document-information entries supported by this tool and removes the PDF catalog's XMP metadata reference when one is present. It is intended for routine metadata cleanup, not as a certified or forensic sanitization process.</p>
        <h2>What This PDF Metadata Tool Does Not Remove</h2>
        <p>PDFs can contain information outside the standard document properties, including annotations, comments, attachments, embedded files, hidden text, layers, form data, digital signatures, revision history, and other objects. This is not a complete sanitization tool and does not guarantee removal of every kind of identifying information. It removes the supported standard document-information fields and the catalog-linked XMP metadata packet; creation or modification dates are included among the editable and removable fields. Digital signatures may be invalidated by editing. Do not rely on this tool alone to sanitize confidential, legal, medical, or otherwise sensitive documents.</p>
        <h2>Privacy and Browser Processing</h2>
        <p>PDF parsing and editing use the PDF library bundled with this website and run locally in your browser. Your selected PDF content is not sent to our PDF-processing API. Normal website analytics and infrastructure logs are covered by the Privacy Policy.</p>
        <h2>Frequently Asked Questions</h2>
        <h3>Can I view PDF metadata without Adobe Acrobat?</h3>
        <p>Yes. Select a PDF to view its standard document information fields and page count in this browser-based PDF metadata viewer.</p>
        <h3>Can I remove the author name from a PDF?</h3>
        <p>Yes. Edit the Author field and leave it blank, or use Clear metadata to remove all supported standard document-information fields.</p>
        <h3>Can I edit PDF metadata on Mac or Windows?</h3>
        <p>The tool runs in a modern browser, so it can be used on supported desktop and mobile operating systems without installing a PDF metadata editor application.</p>
        <h3>Can I batch edit or remove PDF metadata?</h3>
        <p>Yes. Load multiple PDFs, select one file, and use Apply these properties to all PDFs or Clear metadata for each file. Download the modified PDFs individually from the file list.</p>
        <h3>Does clearing metadata guarantee anonymity?</h3>
        <p>No. Standard document properties and an XMP catalog reference are only part of a PDF. Other embedded content may identify a document or its author, so use a dedicated sanitization workflow when stronger assurance is required.</p>
      </div>
    </div>
  `;
}

export async function init() {
  const root = document.querySelector('.pdf-metadata-editor-tool');
  if (!root) return;
  const $ = selector => root.querySelector(selector);
  const status = $('#pdf-status');
  const fileInput = $('#file-input');
  const uploadArea = $('#upload-area');
  const fileList = $('#pdf-file-list');
  const detail = $('#pdf-detail');
  const emptyDetail = $('#pdf-empty-detail');
  const metadataDisplay = $('#pdf-metadata-display');
  const editForm = $('#pdf-edit-form');
  const fieldsGrid = $('#pdf-fields-grid');
  fieldsGrid.innerHTML = FIELD_DEFINITIONS.map(([key, label, type]) => `
    <div class="pdf-field">
      <label for="pdf-field-${key}">${escapeHtml(label)}</label>
      <input id="pdf-field-${key}" name="${key}" type="${type}" autocomplete="off" />
    </div>
  `).join('');
  const xmpNote = $('#pdf-xmp-note');
  const abort = new AbortController();
  const records = [];
  const objectUrls = new Set();
  let activeId = null;
  let nextId = 1;
  let loadSequence = 0;

  const setStatus = (message, kind = 'info') => {
    status.textContent = message;
    status.dataset.kind = kind;
  };
  const activeRecord = () => records.find(record => record.id === activeId);
  const dateInputValue = value => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const pad = number => String(number).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  };
  const dateDisplay = value => value ? new Date(value).toLocaleString() : 'Not specified';
  const displayValue = (key, value) => key.toLowerCase().includes('date') ? dateDisplay(value) : (value || 'Not specified');

  function renderFileList() {
    $('#pdf-file-count').textContent = `${records.length} / ${MAX_PDF_FILES} files`;
    if (!records.length) {
      fileList.innerHTML = '<p class="pdf-empty-state">Your selected files will appear here.</p>';
      return;
    }
    fileList.innerHTML = records.map(record => `
      <div class="pdf-file-row ${record.id === activeId ? 'is-active' : ''}" data-file-id="${record.id}">
        <button class="pdf-file-select" type="button" data-select-file="${record.id}" aria-pressed="${record.id === activeId}">
          <span class="pdf-file-name">${escapeHtml(record.file.name)}</span>
          <span class="pdf-file-meta">${record.metadata.pageCount} pages · ${escapeHtml(formatBytes(record.outputSize))}${record.modified ? ' · Edited' : ''}</span>
        </button>
        <button class="pdf-file-download" type="button" data-download-file="${record.id}" ${record.modified ? '' : 'disabled'} aria-label="Download ${escapeHtml(record.file.name)}">Download</button>
      </div>
    `).join('');
  }

  function renderDetails() {
    const record = activeRecord();
    renderFileList();
    detail.hidden = !record;
    emptyDetail.hidden = Boolean(record);
    if (!record) return;
    $('#pdf-active-name').textContent = record.file.name;
    $('#pdf-active-summary').textContent = `${formatBytes(record.outputSize)} · ${record.metadata.pageCount} page(s)`;
    $('#pdf-change-state').textContent = record.modified ? 'Modified copy ready' : 'Original file';
    $('#pdf-download-one').disabled = !record.modified;
    metadataDisplay.innerHTML = FIELD_DEFINITIONS.map(([key, label]) => `
      <div class="pdf-metadata-item">
        <span class="pdf-metadata-label">${escapeHtml(label)}</span>
        <span class="pdf-metadata-value">${escapeHtml(displayValue(key, record.metadata[key]))}</span>
      </div>
    `).join('') + `
      <div class="pdf-metadata-item"><span class="pdf-metadata-label">Pages</span><span class="pdf-metadata-value">${record.metadata.pageCount}</span></div>
      <div class="pdf-metadata-item"><span class="pdf-metadata-label">File size</span><span class="pdf-metadata-value">${escapeHtml(formatBytes(record.outputSize))}</span></div>
    `;
    xmpNote.hidden = !record.metadata.hasXmpPacket;
    xmpNote.textContent = record.metadata.hasXmpPacket
      ? 'This PDF contains an XMP metadata packet. Saving edits or clearing metadata removes that packet to prevent stale duplicate properties; custom XMP-only fields are not preserved.'
      : 'No XMP metadata reference was detected in the PDF catalog. This does not prove the file contains no other embedded information.';
  }

  function populateEditForm(record) {
    for (const [key] of FIELD_DEFINITIONS) {
      const input = editForm.elements.namedItem(key);
      input.value = key.toLowerCase().includes('date') ? dateInputValue(record.metadata[key]) : (record.metadata[key] || '');
    }
  }

  function readEditValues() {
    return Object.fromEntries(FIELD_DEFINITIONS.map(([key]) => [key, editForm.elements.namedItem(key).value]));
  }

  async function loadFiles(files) {
    const selected = Array.from(files || []);
    if (!selected.length) return;
    const batchError = validatePdfBatch(selected, records.map(record => record.file));
    if (batchError) {
      setStatus(batchError, 'error');
      return;
    }
    const request = ++loadSequence;
    let loadedCount = 0;
    const errors = [];
    for (const file of selected) {
      const validationError = validatePdfFile(file);
      if (validationError) {
        errors.push(`${file.name}: ${validationError}`);
        continue;
      }
      try {
        setStatus(`Reading ${file.name} locally…`);
        const bytes = await file.arrayBuffer();
        if (request !== loadSequence) return;
        if (!hasPdfSignature(bytes)) throw new Error('The file does not have a valid PDF signature.');
        const doc = await PDFDocument.load(bytes, { updateMetadata: false });
        if (request !== loadSequence) return;
        const record = {
          id: nextId++,
          file,
          doc,
          metadata: readPdfMetadata(doc, bytes.byteLength),
          outputSize: bytes.byteLength,
          modified: false
        };
        records.push(record);
        activeId = record.id;
        loadedCount++;
      } catch (error) {
        errors.push(`${file.name}: ${friendlyPdfError(error)}`);
      }
    }
    fileInput.value = '';
    renderDetails();
    if (errors.length) {
      setStatus(`${loadedCount} of ${selected.length} PDF(s) loaded. ${errors.join(' · ')}`, 'error');
    } else if (loadedCount) {
      setStatus(`Loaded ${loadedCount} PDF(s). Choose a PDF to inspect or edit its properties.`, 'success');
    }
    if (loadedCount) window.simpleOnlineToolAnalytics?.trackComplete('inspect_metadata');
  }

  async function updateRecord(record, values) {
    applyPdfMetadata(record.doc, values);
    const bytes = await record.doc.save({ updateMetadata: false });
    record.doc = await PDFDocument.load(bytes, { updateMetadata: false });
    record.outputSize = bytes.byteLength;
    record.metadata = readPdfMetadata(record.doc, record.outputSize);
    record.modified = true;
  }

  async function saveActive(values) {
    const record = activeRecord();
    if (!record) return;
    try {
      setStatus('Updating PDF properties…');
      await updateRecord(record, values);
      editForm.hidden = true;
      renderDetails();
      setStatus('Properties updated. Download the modified PDF to save your copy.', 'success');
      window.simpleOnlineToolAnalytics?.trackComplete('edit_metadata');
    } catch (error) {
      setStatus(friendlyPdfError(error), 'error');
    }
  }

  async function applyToAll(values) {
    if (!records.length) return;
    setStatus(`Applying properties to ${records.length} PDF(s)…`);
    const failures = [];
    for (const record of records) {
      try {
        await updateRecord(record, values);
      } catch (error) {
        failures.push(`${record.file.name}: ${friendlyPdfError(error)}`);
      }
    }
    editForm.hidden = true;
    renderDetails();
    if (failures.length) {
      setStatus(`Updated ${records.length - failures.length} of ${records.length} PDFs. ${failures.join(' · ')}`, 'error');
    } else {
      setStatus(`Updated properties in all ${records.length} PDFs. Download each modified copy from the file list.`, 'success');
    }
    window.simpleOnlineToolAnalytics?.trackComplete('batch_edit_metadata');
  }

  async function clearRecord(record) {
    clearPdfMetadata(record.doc);
    const bytes = await record.doc.save({ updateMetadata: false });
    record.doc = await PDFDocument.load(bytes, { updateMetadata: false });
    record.outputSize = bytes.byteLength;
    record.metadata = readPdfMetadata(record.doc, record.outputSize);
    record.modified = true;
  }

  async function downloadRecord(record) {
    try {
      const bytes = await record.doc.save({ updateMetadata: false });
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      objectUrls.add(url);
      const link = document.createElement('a');
      link.href = url;
      link.download = pdfDownloadName(record.file.name);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => {
        URL.revokeObjectURL(url);
        objectUrls.delete(url);
      }, 30000);
      setStatus(`Downloaded ${link.download}.`, 'success');
      window.simpleOnlineToolAnalytics?.trackAction('download');
    } catch (error) {
      setStatus(`Could not create the modified PDF: ${friendlyPdfError(error)}`, 'error');
    }
  }

  uploadArea.addEventListener('dragover', event => {
    event.preventDefault();
    uploadArea.classList.add('is-dragging');
  }, { signal: abort.signal });
  uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('is-dragging'), { signal: abort.signal });
  uploadArea.addEventListener('drop', event => {
    event.preventDefault();
    uploadArea.classList.remove('is-dragging');
    loadFiles(event.dataTransfer?.files);
  }, { signal: abort.signal });
  fileInput.addEventListener('change', () => loadFiles(fileInput.files), { signal: abort.signal });
  fileList.addEventListener('click', event => {
    const selectButton = event.target.closest('[data-select-file]');
    const downloadButton = event.target.closest('[data-download-file]');
    if (selectButton) {
      activeId = Number(selectButton.dataset.selectFile);
      editForm.hidden = true;
      renderDetails();
    } else if (downloadButton) {
      const record = records.find(item => item.id === Number(downloadButton.dataset.downloadFile));
      if (record?.modified) downloadRecord(record);
    }
  }, { signal: abort.signal });
  $('#pdf-edit-toggle').addEventListener('click', () => {
    const record = activeRecord();
    if (!record) return;
    populateEditForm(record);
    editForm.hidden = false;
    editForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, { signal: abort.signal });
  $('#pdf-cancel-edit').addEventListener('click', () => { editForm.hidden = true; }, { signal: abort.signal });
  editForm.addEventListener('submit', event => {
    event.preventDefault();
    saveActive(readEditValues());
  }, { signal: abort.signal });
  $('#pdf-apply-all').addEventListener('click', () => applyToAll(readEditValues()), { signal: abort.signal });
  $('#pdf-clear-one').addEventListener('click', async () => {
    const record = activeRecord();
    if (!record || !window.confirm(`Clear supported metadata from "${record.file.name}"? This cannot be undone in the original file, but the original upload remains unchanged.`)) return;
    try {
      await clearRecord(record);
      editForm.hidden = true;
      renderDetails();
      setStatus('Supported document-information fields and the XMP catalog reference were cleared from the working copy. Download it to keep the changes.', 'success');
      window.simpleOnlineToolAnalytics?.trackComplete('clear_metadata');
    } catch (error) {
      setStatus(friendlyPdfError(error), 'error');
    }
  }, { signal: abort.signal });
  $('#pdf-download-one').addEventListener('click', () => {
    const record = activeRecord();
    if (record?.modified) downloadRecord(record);
  }, { signal: abort.signal });

  $('#pdf-clear-all').addEventListener('click', async () => {
    if (!records.length || !window.confirm(`Clear supported metadata from all ${records.length} loaded PDFs? The original uploads remain unchanged.`)) return;
    setStatus(`Clearing supported metadata from ${records.length} PDF(s)…`);
    const failures = [];
    for (const record of records) {
      try {
        await clearRecord(record);
      } catch (error) {
        failures.push(`${record.file.name}: ${friendlyPdfError(error)}`);
      }
    }
    editForm.hidden = true;
    renderDetails();
    if (failures.length) setStatus(`Cleared metadata from ${records.length - failures.length} of ${records.length} PDFs. ${failures.join(' · ')}`, 'error');
    else setStatus(`Cleared supported metadata from all ${records.length} PDFs. Download each modified copy from the file list.`, 'success');
    window.simpleOnlineToolAnalytics?.trackComplete('batch_clear_metadata');
  }, { signal: abort.signal });

  renderDetails();
  return () => {
    loadSequence++;
    abort.abort();
    for (const url of objectUrls) URL.revokeObjectURL(url);
    records.length = 0;
  };
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / (1024 ** index)).toFixed(index ? 1 : 0)} ${units[index]}`;
}

function friendlyPdfError(error) {
  const message = String(error?.message || error || 'Unknown PDF error');
  if (/encrypted|password/i.test(message)) return 'This PDF is encrypted or password-protected. Remove its password protection before editing.';
  if (/invalid pdf|not a pdf|failed to parse|corrupt/i.test(message)) return 'This file is not a readable PDF or is damaged.';
  return message.length > 220 ? `${message.slice(0, 217)}…` : message;
}
