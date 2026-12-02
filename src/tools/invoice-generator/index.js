/**
 * Invoice Generator Tool
 * Creates invoices, estimates and quotes locally with a live preview and PDF export.
 */

import { calculateInvoiceTotals, formatInvoiceCurrency, validateInvoice } from './engine.js';

export function render() {
  return `
    <div class="invoice-generator-tool">
      <div class="tool-container">
        <div class="tool-interface">
          <div class="tool-main">
            <div class="form-section">
              <div class="section-title">From (Your Details)</div>
              <div class="form-group">
                <label for="from-company">Company/Name <span aria-label="required" class="required">*</span></label>
                <input type="text" id="from-company" placeholder="Your Company Name" aria-required="true" />
              </div>
              <div class="form-group">
                <label for="from-address">Address</label>
                <textarea id="from-address" placeholder="123 Main Street&#10;City, State 12345&#10;Country" rows="3"></textarea>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="from-email">Email</label>
                  <input type="email" id="from-email" placeholder="your@email.com" />
                </div>
                <div class="form-group">
                  <label for="from-phone">Phone</label>
                  <input type="tel" id="from-phone" placeholder="+1 (555) 123-4567" />
                </div>
              </div>
            </div>

            <div class="form-section">
              <div class="section-title">To (Client Details)</div>
              <div class="form-group">
                <label for="to-company">Company/Name <span aria-label="required" class="required">*</span></label>
                <input type="text" id="to-company" placeholder="Client Company Name" aria-required="true" />
              </div>
              <div class="form-group">
                <label for="to-address">Address</label>
                <textarea id="to-address" placeholder="456 Business Ave&#10;City, State 67890&#10;Country" rows="3"></textarea>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="to-email">Email</label>
                  <input type="email" id="to-email" placeholder="client@email.com" />
                </div>
                <div class="form-group">
                  <label for="to-phone">Phone</label>
                  <input type="tel" id="to-phone" placeholder="+1 (555) 987-6543" />
                </div>
              </div>
            </div>

            <div class="form-section">
              <div class="section-title">Invoice Details</div>
              <div class="form-row">
                <div class="form-group">
                  <label for="invoice-number">Invoice Number</label>
                  <input type="text" id="invoice-number" placeholder="INV-001" />
                </div>
                <div class="form-group">
                  <label for="invoice-date">Invoice Date</label>
                  <input type="date" id="invoice-date" />
                </div>
                <div class="form-group">
                  <label for="due-date">Due Date</label>
                  <input type="date" id="due-date" />
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="document-type">Document Type</label>
                  <select id="document-type">
                    <option value="invoice">Invoice</option>
                    <option value="estimate">Estimate</option>
                    <option value="quote">Quote</option>
                    <option value="proforma">Pro Forma Invoice</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="invoice-template">Layout</label>
                  <select id="invoice-template">
                    <option value="classic">Classic</option>
                    <option value="modern">Modern</option>
                    <option value="minimal">Minimal</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="invoice-color">Accent Color</label>
                  <select id="invoice-color" aria-label="Invoice accent color">
                    <option value="37,99,235">Ocean Blue</option>
                    <option value="15,118,110">Emerald</option>
                    <option value="109,40,217">Violet</option>
                    <option value="51,65,85">Slate</option>
                    <option value="190,18,60">Rose</option>
                    <option value="180,83,9">Amber</option>
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label for="currency">Currency</label>
                <select id="currency">
                  <option value="USD">USD — US Dollar</option><option value="EUR">EUR — Euro</option>
                  <option value="GBP">GBP — Pound Sterling</option><option value="CAD">CAD — Canadian Dollar</option>
                  <option value="AUD">AUD — Australian Dollar</option><option value="NZD">NZD — New Zealand Dollar</option>
                  <option value="CHF">CHF — Swiss Franc</option><option value="JPY">JPY — Japanese Yen</option>
                  <option value="CNY">CNY — Chinese Yuan</option><option value="INR">INR — Indian Rupee</option>
                  <option value="SGD">SGD — Singapore Dollar</option><option value="HKD">HKD — Hong Kong Dollar</option>
                  <option value="SEK">SEK — Swedish Krona</option><option value="NOK">NOK — Norwegian Krone</option>
                  <option value="DKK">DKK — Danish Krone</option><option value="PLN">PLN — Polish Zloty</option>
                  <option value="CZK">CZK — Czech Koruna</option><option value="AED">AED — UAE Dirham</option>
                  <option value="SAR">SAR — Saudi Riyal</option><option value="ZAR">ZAR — South African Rand</option>
                  <option value="MXN">MXN — Mexican Peso</option><option value="BRL">BRL — Brazilian Real</option>
                  <option value="THB">THB — Thai Baht</option><option value="VND">VND — Vietnamese Dong</option>
                  <option value="PHP">PHP — Philippine Peso</option><option value="IDR">IDR — Indonesian Rupiah</option>
                  <option value="MYR">MYR — Malaysian Ringgit</option><option value="KRW">KRW — South Korean Won</option>
                  <option value="TRY">TRY — Turkish Lira</option><option value="ILS">ILS — Israeli New Shekel</option>
                  <option value="KWD">KWD — Kuwaiti Dinar</option>
                </select>
              </div>
            </div>

            <div class="form-section">
              <div class="section-title">Items</div>
              <div id="items-container">
                <!-- Items will be dynamically added here -->
              </div>
              <button type="button" id="add-item-btn" class="btn btn-secondary">+ Add Item</button>
            </div>

            <div class="form-section">
              <div class="section-title">Additional Settings</div>
              <div class="form-row">
                <div class="form-group">
                  <label for="tax-rate">Tax Rate (%)</label>
                  <input type="number" id="tax-rate" placeholder="0" min="0" max="100" step="0.01" />
                </div>
                <div class="form-group">
                  <label for="discount-rate">Discount (%)</label>
                  <input type="number" id="discount-rate" placeholder="0" min="0" max="100" step="0.01" />
                </div>
              </div>
              <small class="field-help">The percentage discount is deducted before tax is calculated. Check local tax rules before issuing an invoice.</small>
              <div class="form-group">
                <label for="amount-paid">Amount Already Paid</label>
                <input type="number" id="amount-paid" min="0" max="1000000" step="0.01" value="0" inputmode="decimal" />
              </div>
              <div class="form-group">
                <label for="payment-terms">Payment Terms</label>
                <input type="text" id="payment-terms" maxlength="160" placeholder="e.g. Due within 14 days" />
              </div>
              <div class="form-group">
                <label for="logo-upload">Business Logo (PNG or JPG, up to 500 KB)</label>
                <input type="file" id="logo-upload" accept="image/png,image/jpeg" />
                <img id="logo-preview" class="invoice-logo-preview" alt="Business logo preview" width="160" height="72" hidden />
              </div>
              <div class="form-group">
                <label for="notes">Notes</label>
                <textarea id="notes" placeholder="Project details, payment instructions, or additional information..." rows="3"></textarea>
              </div>
            </div>

            <div class="form-actions">
              <button id="generate-pdf-btn" class="btn btn-primary" aria-describedby="pdf-help">
                <span class="btn-icon" aria-hidden="true">📄</span>
                Download PDF
              </button>
              <small id="pdf-help" class="sr-only">Generate and download your invoice as a PDF file</small>
              <button type="button" id="clear-form-btn" class="btn btn-secondary" aria-describedby="clear-help">
                Clear Form
              </button>
              <small id="clear-help" class="sr-only">Reset all form fields to start fresh</small>
              <p id="invoice-status" class="invoice-status" role="status" aria-live="polite"></p>
            </div>
        </div>

        <!-- Invoice Preview Section -->
        <div class="tool-results">
          <div class="preview-header">
            <div class="section-title">Invoice Preview</div>
            <div class="preview-actions">
              <button type="button" id="zoom-out-btn" class="btn zoom-btn" aria-label="Zoom out">-</button>
              <span id="zoom-level">100%</span>
              <button type="button" id="zoom-in-btn" class="btn zoom-btn" aria-label="Zoom in">+</button>
            </div>
          </div>
          <div class="invoice-preview-container">
            <div id="invoice-preview" class="invoice-preview">
              <!-- Invoice preview will be generated here -->
            </div>
          </div>
        </div>

      <!-- SEO Content Section -->
      <div class="seo-content">
        <h2>Understanding the Invoice Generator</h2>
        <p>
          Create a professional invoice online for freelance work, client services, or small-business sales. Enter sender and customer details, add itemized services or products, choose a currency, apply a percentage discount and tax rate, and review the live document before downloading a PDF.
        </p>
        <p>
          This PDF invoice generator creates the document in your browser and lets you review the result before downloading. Invoice details are not uploaded to an account or invoicing service; draft persistence depends on the browser's local storage settings.
        </p>

        <h2>How to Use Our Invoice Generator</h2>
        <p>Creating professional invoices with our <strong>invoice generator</strong> is straightforward and intuitive:</p>
        <ol class="instruction-list">
          <li><strong>Enter Your Business Details:</strong> Fill in your company name, address, email, and phone number in the "From" section to establish your professional identity.</li>
          <li><strong>Add Client Information:</strong> Input your client's company details, contact information, and billing address in the "To" section for accurate delivery.</li>
          <li><strong>Set Invoice Parameters:</strong> Specify your invoice number, date, due date, and preferred currency to maintain proper record-keeping standards.</li>
          <li><strong>Add Invoice Items:</strong> Use the dynamic item system to add products or services, including descriptions, quantities, and unit prices for transparent billing.</li>
          <li><strong>Apply Taxes and Discounts:</strong> Enter the percentage discount and tax rate you have determined for the transaction. The calculator deducts the discount before calculating tax; verify local tax rules and invoice requirements yourself.</li>
          <li><strong>Review and Download:</strong> Use the real-time preview to verify all details, then click "Download PDF" to generate your professional invoice instantly.</li>
        </ol>
        <p>
          The invoice generator automatically calculates totals, applies taxes and discounts, and formats the invoice preview and PDF using the details and rates you enter. Check tax treatment, required invoice fields, and local legal requirements before sending it.
        </p>

        <h2>Online Invoice Generator for Modern Businesses</h2>
        <p>
          This free online invoice maker runs in your browser without an account. Use it to create an invoice, estimate, or quote; select a classic, modern, or minimal layout with six accent color options; and download the matching design as a PDF. It is designed for one-off document creation rather than cloud accounting or invoice delivery.
        </p>
        <p>
          Open the online invoice maker on a desktop, tablet, or phone to create a document. Drafts are stored only in the current browser when local storage is available; they do not sync automatically between devices.
        </p>
        <p>
          The <strong>online invoice generator</strong> processes invoice fields in your browser and does not send them to an invoicing account or service. Browser storage is local to this device and may be cleared by browser settings or the user.
        </p>

        <h2>Free Invoice Generator Features</h2>
        <p>
          This free invoice generator includes itemized line items (up to 200 per document), quantity and rate calculations, percentage discounts, tax calculations, amount-paid and balance-due or credit-balance fields, payment terms, a business-logo option, four document types, three visually distinct layouts, six accent colors, and matching PDF export. It does not send invoices, process payments, sync drafts, or verify tax compliance.
        </p>
        <p>
          Your draft is saved locally in this browser when storage is available. No invoice data is uploaded to an account or sent to an invoice service. Download each finished PDF and keep your own records; clearing browser data or using another device will not transfer saved drafts.
        </p>
        <p>
          An invoice generator should be easy to review and edit. This tool includes local date defaults, a range of international currencies with currency-specific decimal precision, dynamic line items, a live preview, and PDF download. Review the generated document carefully before sending it.
        </p>

        <h2>Invoice Templates, Estimates, and Quotes</h2>
        <p>
          Choose a classic, modern, or minimal layout for the document preview and PDF. Switch between invoice, estimate, quote, and pro forma invoice documents while keeping the same itemized pricing and calculation workflow. These are editable PDF layouts, not downloadable Word or Google Docs files.
        </p>
        <p>
          The live preview updates as you edit the document. Longer line descriptions and notes wrap, and PDF exports add pages when the line-item list exceeds one page. The invoice generator with logo option accepts a PNG or JPG image up to 500 KB and embeds it in the PDF.
        </p>
        <p>
          Customization options within our <strong>professional invoice</strong> templates include currency selection, tax rate configuration, discount application, and flexible note sections. These features allow you to adapt the invoice format to your specific business needs, industry requirements, and client preferences while maintaining the professional appearance that facilitates prompt payment.
        </p>

        <h2>Freelance and Small Business Invoice Maker</h2>
        <p>Use the freelance invoice generator for hourly work, fixed-price projects, consulting, design, and other services. The small business invoice generator workflow supports the same itemized products and services, client details, payment terms, and amount-paid fields.</p>

        <h2>Pro Forma Invoice, Estimate, and Quote Generator</h2>
        <p>Use the pro forma invoice generator mode for preliminary transaction details, the estimate generator for projected work, or the quote generator for a proposed price. Pro forma invoices and estimates are not proof of payment or a guarantee of tax or customs compliance. Confirm the required fields and legal treatment for your jurisdiction before issuing one.</p>

        <h2>Frequently Asked Questions</h2>
        
        <h3>Is this invoice generator completely free to use?</h3>
        <p>Yes. You can create invoices and download PDFs without an account, subscription, or watermark. Each document supports up to 200 line items; the tool does not impose a monthly invoice quota.</p>
        
        <h3>Can I add my business logo and choose a template?</h3>
        <p>Yes. Upload a PNG or JPG logo up to 500 KB, then choose a classic, modern, or minimal layout and one of six accent colors. You can switch between invoice, estimate, quote, and pro forma invoice documents. The image is processed locally and saved with the draft when browser storage allows.</p>
        
        <h3>Is my business and client information secure?</h3>
        <p>Invoice fields are processed in your browser and are not sent to an invoicing account or service. Drafts may be stored in this browser's local storage. Protect access to your device and clear browser data when appropriate.</p>

        <h3>Can I save an invoice draft?</h3>
        <p>The tool attempts to save the complete draft, including parties, line items, dates, currency, tax, discount, payment details, notes, document type, layout, and logo, in this browser's local storage. Browser storage may be unavailable or cleared, so download the PDF for your records.</p>

        <h3>What file format does the invoice generator export?</h3>
        <p>The invoice generator exports professional PDF files that are compatible with all devices and can be easily emailed to clients, printed for records, or stored in your accounting system.</p>

        <h3>Which currencies and tax settings are supported?</h3>
        <p>The currency selector includes a range of international ISO currency codes, with decimal precision formatted according to each currency. You can enter a percentage tax and discount, but tax rules vary by jurisdiction. Verify local invoice requirements and rates before issuing a document.</p>

        <h2>Invoice Generator and Your Business Workflow</h2>
        <p>
          Use this invoice generator for freelance services, consulting, or product sales, then download the PDF and store it in your own record-keeping system. The tool does not send invoices, accept payments, or track whether a customer has paid.
        </p>
        <p>
          If you need to inspect or update PDF document properties after export, use the <strong>PDF Metadata Editor</strong>. Keep your downloaded invoices in your own accounting or document system; this tool does not provide cloud storage or payment tracking.
        </p>
      </div>
      </div>
    </div>
  </div>
  `;
}

export async function init() {
  // Load the PDF export dependency only when the user requests a PDF.

  // Initialize form elements
  const fromCompany = document.getElementById('from-company');
  const fromAddress = document.getElementById('from-address');
  const fromEmail = document.getElementById('from-email');
  const fromPhone = document.getElementById('from-phone');
  
  const toCompany = document.getElementById('to-company');
  const toAddress = document.getElementById('to-address');
  const toEmail = document.getElementById('to-email');
  const toPhone = document.getElementById('to-phone');
  
  const invoiceNumber = document.getElementById('invoice-number');
  const invoiceDate = document.getElementById('invoice-date');
  const dueDate = document.getElementById('due-date');
  const currency = document.getElementById('currency');
  
  const taxRate = document.getElementById('tax-rate');
  const discountRate = document.getElementById('discount-rate');
  const notes = document.getElementById('notes');
  const documentType = document.getElementById('document-type');
  const invoiceTemplate = document.getElementById('invoice-template');
  const invoiceColor = document.getElementById('invoice-color');
  const amountPaid = document.getElementById('amount-paid');
  const paymentTerms = document.getElementById('payment-terms');
  const logoUpload = document.getElementById('logo-upload');
  const logoPreview = document.getElementById('logo-preview');
  const invoiceStatus = document.getElementById('invoice-status');
  
  const itemsContainer = document.getElementById('items-container');
  const addItemBtn = document.getElementById('add-item-btn');
  const generatePdfBtn = document.getElementById('generate-pdf-btn');
  const clearFormBtn = document.getElementById('clear-form-btn');
  
  const invoicePreview = document.getElementById('invoice-preview');
  const zoomInBtn = document.getElementById('zoom-in-btn');
  const zoomOutBtn = document.getElementById('zoom-out-btn');
  const zoomLevel = document.getElementById('zoom-level');

  let items = [];
  let logoDataUrl = '';
  let nextItemId = 0;
  let currentZoom = 100;
  let updateTimeout = null;

  // Use local calendar dates rather than UTC to avoid off-by-one dates near midnight.
  const toLocalDateInput = date => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const today = toLocalDateInput(new Date());
  invoiceDate.value = today;
  
  // Set due date to 30 days from now
  const dueDateTime = new Date();
  dueDateTime.setDate(dueDateTime.getDate() + 30);
  dueDate.value = toLocalDateInput(dueDateTime);

  // Generate unique invoice number
  invoiceNumber.value = `INV-${Date.now().toString().slice(-6)}`;

  // Restore the complete draft when browser storage is available.
  loadFormData();
  if (items.length === 0) addItem();

  // Event listeners with smart debouncing for performance
  function debounceUpdate() {
    // Use window-scoped timeout for proper cleanup
    clearTimeout(window.invoiceGeneratorTimeout);
    
    // Smart debouncing: longer delay for complex operations
    const delay = items.length > 10 ? 300 : 100;
    window.invoiceGeneratorTimeout = setTimeout(() => {
      items.forEach(updateItemAmount);
      updatePreview();
      saveFormData();
    }, delay);
  }

  // Form field event listeners
  [fromCompany, fromAddress, fromEmail, fromPhone, toCompany, toAddress, 
   toEmail, toPhone, invoiceNumber, invoiceDate, dueDate, currency, 
   taxRate, discountRate, notes, documentType, invoiceTemplate, invoiceColor, amountPaid, paymentTerms].forEach(field => {
    field.addEventListener('input', debounceUpdate);
    field.addEventListener('change', debounceUpdate);
  });

  // Add item functionality
  addItemBtn.addEventListener('click', () => {
    addItem();
    updatePreview();
  });

  // Keep logo handling local; reject oversized or unsupported image files.
  logoUpload.addEventListener('change', () => {
    const file = logoUpload.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 512000) {
      logoUpload.value = '';
      showStatus('Choose a PNG or JPG logo smaller than 500 KB.', true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string' || !reader.result.startsWith('data:image/')) {
        logoUpload.value = '';
        showStatus('The selected logo could not be read.', true);
        return;
      }
      // MIME types can be spoofed. Decode the actual image before storing it or
      // exposing it to the preview/PDF renderer, and reject extreme dimensions.
      const image = new Image();
      image.onload = () => {
        const pixelCount = image.naturalWidth * image.naturalHeight;
        if (!image.naturalWidth || !image.naturalHeight || pixelCount > 25_000_000) {
          logoUpload.value = '';
          showStatus('Choose a valid logo image no larger than 25 megapixels.', true);
          return;
        }
        logoDataUrl = reader.result;
        logoPreview.src = logoDataUrl;
        logoPreview.hidden = false;
        updatePreview();
        saveFormData();
        showStatus('Logo added to the invoice.');
      };
      image.onerror = () => {
        logoUpload.value = '';
        showStatus('The selected file is not a valid PNG or JPG image.', true);
      };
      image.src = reader.result;
    };
    reader.onerror = () => {
      logoUpload.value = '';
      showStatus('The selected logo could not be read.', true);
    };
    reader.readAsDataURL(file);
  });

  // PDF generation
  generatePdfBtn.addEventListener('click', generatePDF);

  // Clear form
  clearFormBtn.addEventListener('click', clearForm);

  // Zoom controls
  zoomInBtn.addEventListener('click', () => {
    const maxZoom = window.innerWidth <= 767 ? 100 : 150;
    if (currentZoom < maxZoom) {
      currentZoom = Math.min(maxZoom, currentZoom + 10);
      updateZoom();
    }
  });

  zoomOutBtn.addEventListener('click', () => {
    if (currentZoom > 50) {
      currentZoom -= 10;
      updateZoom();
    }
  });

  function addItem() {
    if (items.length >= 200) {
      showStatus('An invoice can contain no more than 200 line items.', true);
      return;
    }
    const itemIndex = nextItemId++;
    const itemHtml = `
      <div class="item-row" data-index="${itemIndex}">
        <div class="item-controls">
          <div class="form-group">
            <label for="item-description-${itemIndex}">Description</label>
            <input type="text" id="item-description-${itemIndex}" class="item-description" placeholder="Service or product description" />
          </div>
          <div class="form-group">
            <label for="item-quantity-${itemIndex}">Quantity</label>
            <input type="number" id="item-quantity-${itemIndex}" class="item-quantity" placeholder="1" min="0" max="1000000" step="0.01" />
          </div>
          <div class="form-group">
            <label for="item-rate-${itemIndex}">Rate</label>
            <input type="number" id="item-rate-${itemIndex}" class="item-rate" placeholder="0.00" min="0" max="1000000" step="0.01" />
          </div>
          <div class="form-group">
            <label for="item-amount-${itemIndex}">Amount</label>
            <input type="text" id="item-amount-${itemIndex}" class="item-amount" readonly aria-live="polite" />
          </div>
          <button type="button" class="btn remove-item-btn" title="Remove item">×</button>
        </div>
      </div>
    `;
    
    itemsContainer.insertAdjacentHTML('beforeend', itemHtml);
    
    const itemRow = itemsContainer.lastElementChild;
    const descriptionEl = itemRow.querySelector('.item-description');
    const quantityEl = itemRow.querySelector('.item-quantity');
    const rateEl = itemRow.querySelector('.item-rate');
    const amountEl = itemRow.querySelector('.item-amount');
    const removeBtn = itemRow.querySelector('.remove-item-btn');

    // Default values
    quantityEl.value = '1';
    rateEl.value = '0.00';

    const item = {
      description: '',
      quantity: 1,
      rate: 0,
      amount: 0,
      elements: { descriptionEl, quantityEl, rateEl, amountEl }
    };

    items.push(item);

    // Event listeners for item fields
    descriptionEl.addEventListener('input', (e) => {
      item.description = e.target.value;
      debounceUpdate();
    });

    quantityEl.addEventListener('input', (e) => {
      item.quantity = parseFloat(e.target.value) || 0;
      updateItemAmount(item);
      debounceUpdate();
    });

    rateEl.addEventListener('input', (e) => {
      item.rate = parseFloat(e.target.value) || 0;
      updateItemAmount(item);
      debounceUpdate();
    });

    // Remove item functionality  
    removeBtn.addEventListener('click', () => {
      const index = items.indexOf(item);
      if (index >= 0) items.splice(index, 1);
      itemRow.remove();
      updateItemIndexes();
      debounceUpdate();
    });

    updateItemAmount(item);
  }

  function updateItemAmount(item) {
    const quantity = Math.max(0.000001, Math.min(Number(item.quantity) || 0, 1_000_000));
    const rate = Math.max(0, Math.min(Number(item.rate) || 0, 1_000_000));
    try {
      item.amount = calculateInvoiceTotals([{ quantity, rate }], { currency: currency.value }).items[0].amount;
    } catch {
      item.amount = 0;
    }
    item.elements.amountEl.value = formatCurrency(item.amount);
  }

  function updateItemIndexes() {
    const itemRows = itemsContainer.querySelectorAll('.item-row');
    itemRows.forEach((row, index) => {
      row.dataset.index = index;
    });
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>\"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;'
    })[character]);
  }

  function formatCurrency(amount) {
    return formatInvoiceCurrency(Number(amount) || 0, currency.value || 'USD');
  }

  function calculateTotals() {
    const safeNumber = value => {
      const number = Number(value);
      return Number.isFinite(number) && number >= 0 ? Math.min(number, 1_000_000) : 0;
    };
    const previewItems = items.map(item => ({
      ...item,
      quantity: Math.max(0.000001, safeNumber(item.quantity)),
      rate: safeNumber(item.rate)
    }));
    const calculationError = 'Some invoice amounts exceed the supported calculation range. Reduce quantities or rates before downloading.';
    try {
      const result = calculateInvoiceTotals(previewItems, {
        currency: currency.value || 'USD',
        taxRate: Math.min(100, safeNumber(taxRate.value)),
        discountRate: Math.min(100, safeNumber(discountRate.value)),
        amountPaid: safeNumber(amountPaid.value)
      });
      if (invoiceStatus.textContent === calculationError) showStatus('');
      return result;
    } catch {
      showStatus(calculationError, true);
      return calculateInvoiceTotals(previewItems.map(item => ({ ...item, rate: 0 })), {
        currency: currency.value || 'USD', taxRate: 0, discountRate: 0, amountPaid: 0
      });
    }
  }

  function getInvoiceData() {
    return {
      fromCompany: fromCompany.value, fromAddress: fromAddress.value, fromEmail: fromEmail.value, fromPhone: fromPhone.value,
      toCompany: toCompany.value, toAddress: toAddress.value, toEmail: toEmail.value, toPhone: toPhone.value,
      invoiceNumber: invoiceNumber.value, invoiceDate: invoiceDate.value, dueDate: dueDate.value,
      taxRate: taxRate.value, discountRate: discountRate.value, amountPaid: amountPaid.value,
      currency: currency.value,
      items: items.map(item => ({ description: item.description, quantity: item.quantity, rate: item.rate }))
    };
  }

  function showStatus(message, isError = false) {
    invoiceStatus.textContent = message;
    invoiceStatus.classList.toggle('is-error', isError);
  }

  function updatePreview() {
    const totals = calculateTotals();
    const itemsHtml = totals.items.map(item => `
      <tr>
        <td class="item-desc">${escapeHtml(item.description || 'Service/Product')}</td>
        <td class="item-qty">${item.quantity}</td>
        <td class="item-rate">${formatCurrency(item.rate)}</td>
        <td class="item-amount">${formatCurrency(item.amount)}</td>
      </tr>
    `).join('');

    const typeLabel = ({ invoice: 'INVOICE', estimate: 'ESTIMATE', quote: 'QUOTE', proforma: 'PRO FORMA INVOICE' })[documentType.value] || 'INVOICE';
    const previewHtml = `
      <div class="invoice-preview invoice-template-${escapeHtml(invoiceTemplate.value)}" style="--invoice-accent:rgb(${invoiceColor.value})">
        <div class="invoice-document">
          <div class="invoice-header">
            <div class="invoice-brand">
              ${logoDataUrl ? `<img class="invoice-logo" src="${escapeHtml(logoDataUrl)}" alt="Business logo" />` : ''}
              <div class="invoice-title">${typeLabel}</div>
            </div>
            <div class="invoice-meta">
              <div class="invoice-number">${typeLabel.charAt(0) + typeLabel.slice(1).toLowerCase()} #${escapeHtml(invoiceNumber.value || 'INV-001')}</div>
              <div class="invoice-dates">
                <div>Date: ${escapeHtml(invoiceDate.value || today)}</div>
                <div>${documentType.value === 'invoice' ? 'Due' : 'Valid until'}: ${escapeHtml(dueDate.value || today)}</div>
              </div>
            </div>
          </div>

        <div class="invoice-parties">
          <div class="invoice-from">
            <div class="party-label">From:</div>
            <div class="party-details">
              <div class="company-name">${escapeHtml(fromCompany.value || 'Your Company')}</div>
              <div class="address">${escapeHtml(fromAddress.value).replace(/\n/g, '<br>') || 'Your Address'}</div>
              ${fromEmail.value ? `<div class="contact">Email: ${escapeHtml(fromEmail.value)}</div>` : ''}
              ${fromPhone.value ? `<div class="contact">Phone: ${escapeHtml(fromPhone.value)}</div>` : ''}
            </div>
          </div>
          
          <div class="invoice-to">
            <div class="party-label">To:</div>
            <div class="party-details">
              <div class="company-name">${escapeHtml(toCompany.value || 'Client Company')}</div>
              <div class="address">${escapeHtml(toAddress.value).replace(/\n/g, '<br>') || 'Client Address'}</div>
              ${toEmail.value ? `<div class="contact">Email: ${escapeHtml(toEmail.value)}</div>` : ''}
              ${toPhone.value ? `<div class="contact">Phone: ${escapeHtml(toPhone.value)}</div>` : ''}
            </div>
          </div>
        </div>

        <div class="invoice-items">
          <div class="table-container">
            <table class="items-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>Rate</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>
          </div>
        </div>

        <div class="invoice-totals">
          <div class="totals-section">
            <div class="total-row">
              <span class="total-label">Subtotal:</span>
              <span class="total-value">${formatCurrency(totals.subtotal)}</span>
            </div>
            ${totals.discountAmount > 0 ? `
              <div class="total-row">
                <span class="total-label">Discount (${discountRate.value}%):</span>
                <span class="total-value">-${formatCurrency(totals.discountAmount)}</span>
              </div>
            ` : ''}
            ${totals.taxAmount > 0 ? `
              <div class="total-row">
                <span class="total-label">Tax (${taxRate.value}%):</span>
                <span class="total-value">${formatCurrency(totals.taxAmount)}</span>
              </div>
            ` : ''}
            <div class="total-row total-final">
              <span class="total-label">${documentType.value === 'invoice' ? 'Total Due:' : 'Estimated Total:'}</span>
              <span class="total-value">${formatCurrency(totals.total)}</span>
            </div>
            ${totals.amountPaid > 0 ? `
              <div class="total-row"><span class="total-label">Paid:</span><span class="total-value">${formatCurrency(totals.amountPaid)}</span></div>
              <div class="total-row total-final"><span class="total-label">${totals.creditBalance > 0 ? 'Credit Balance:' : 'Balance Due:'}</span><span class="total-value">${formatCurrency(totals.creditBalance > 0 ? totals.creditBalance : totals.balanceDue)}</span></div>
            ` : ''}
            ${paymentTerms.value ? `<div class="total-row"><span class="total-label">Payment Terms:</span><span class="total-value">${escapeHtml(paymentTerms.value)}</span></div>` : ''}
          </div>
        </div>

          ${notes.value ? `
            <div class="invoice-notes">
              <div class="notes-label">Notes:</div>
              <div class="notes-content">${escapeHtml(notes.value).replace(/\n/g, '<br>')}</div>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    invoicePreview.innerHTML = previewHtml;
    
    // Apply current zoom level to the new preview
    setTimeout(() => updateZoom(), 10);
  }

  function updateZoom() {
    const previewElement = document.querySelector('#invoice-preview > .invoice-preview');
    if (previewElement) {
      const isMobile = window.innerWidth <= 767;
      const maxZoom = isMobile ? 100 : 150;
      currentZoom = Math.min(currentZoom, maxZoom);
      const effectiveZoom = currentZoom;
      previewElement.style.transform = `scale(${effectiveZoom / 100})`;
      previewElement.style.transformOrigin = 'top left';
      zoomLevel.textContent = `${effectiveZoom}%`;
      
      // Adjust container width compensation for zoom levels
      if (isMobile) {
        const compensationFactor = 100 / effectiveZoom;
        previewElement.style.width = `${compensationFactor}%`;
      } else {
        previewElement.style.width = 'fit-content';
      }
    }
  }

  function saveFormData() {
    const data = {
      ...getInvoiceData(),
      currency: currency.value,
      documentType: documentType.value,
      invoiceTemplate: invoiceTemplate.value,
      invoiceColor: invoiceColor.value,
      paymentTerms: paymentTerms.value,
      logoDataUrl,
      notes: notes.value
    };
    try {
      localStorage.setItem('invoiceGeneratorData', JSON.stringify(data));
    } catch (error) {
      showStatus('Draft could not be saved in this browser. You can still download the PDF.', true);
    }
  }

  function loadFormData() {
    let data;
    try {
      const raw = localStorage.getItem('invoiceGeneratorData');
      if (!raw) return;
      data = JSON.parse(raw);
      if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    } catch (error) {
      showStatus('A saved draft could not be read. Start a new invoice or clear browser storage.', true);
      return;
    }
    const fields = {
      fromCompany, fromAddress, fromEmail, fromPhone, toCompany, toAddress, toEmail, toPhone,
      invoiceNumber, invoiceDate, dueDate, currency, taxRate, discountRate, notes,
      documentType, invoiceTemplate, invoiceColor, amountPaid, paymentTerms
    };
    for (const [key, field] of Object.entries(fields)) {
      if (data[key] !== undefined && data[key] !== null) field.value = String(data[key]);
    }
    const validCurrencies = new Set(Array.from(currency.options, option => option.value));
    if (!validCurrencies.has(currency.value)) currency.value = 'USD';
    if (!['invoice', 'estimate', 'quote', 'proforma'].includes(documentType.value)) documentType.value = 'invoice';
    if (!['classic', 'modern', 'minimal'].includes(invoiceTemplate.value)) invoiceTemplate.value = 'classic';
    const validInvoiceColors = new Set(Array.from(invoiceColor.options, option => option.value));
    if (!validInvoiceColors.has(invoiceColor.value)) invoiceColor.value = '37,99,235';
    if (typeof data.logoDataUrl === 'string' && data.logoDataUrl.length <= 700000 &&
        /^data:image\/(?:png|jpeg);base64,/i.test(data.logoDataUrl)) {
      logoDataUrl = data.logoDataUrl;
      logoPreview.src = logoDataUrl;
      logoPreview.hidden = false;
    }

    if (Array.isArray(data.items)) {
      data.items.slice(0, 200).forEach(saved => {
        addItem();
        const item = items[items.length - 1];
        item.description = String(saved.description ?? '');
        item.quantity = Number(saved.quantity) || 1;
        item.rate = Number(saved.rate) || 0;
        item.elements.descriptionEl.value = item.description;
        item.elements.quantityEl.value = String(item.quantity);
        item.elements.rateEl.value = String(item.rate);
        updateItemAmount(item);
      });
    }
  }

  function clearForm() {
    [fromCompany, fromAddress, fromEmail, fromPhone, toCompany, toAddress,
     toEmail, toPhone, taxRate, discountRate, notes, amountPaid, paymentTerms].forEach(field => { field.value = ''; });
    invoiceDate.value = today;
    const due = new Date();
    due.setDate(due.getDate() + 30);
    dueDate.value = toLocalDateInput(due);
    invoiceNumber.value = `INV-${Date.now().toString().slice(-6)}`;
    currency.value = 'USD';
    documentType.value = 'invoice';
    invoiceTemplate.value = 'classic';
    invoiceColor.value = '37,99,235';
    logoDataUrl = '';
    logoUpload.value = '';
    logoPreview.removeAttribute('src');
    logoPreview.hidden = true;
    items = [];
    itemsContainer.innerHTML = '';
    nextItemId = 0;
    addItem();
    try {
      localStorage.removeItem('invoiceGeneratorData');
      showStatus('Form cleared. Your next invoice is ready.');
    } catch (error) {
      showStatus('The form was cleared, but the saved draft could not be removed from browser storage.', true);
    }
    updatePreview();
  }

  async function generatePDF() {
    const validation = validateInvoice(getInvoiceData());
    if (!validation.valid) {
      showStatus(validation.errors.join(' '), true);
      return;
    }
    generatePdfBtn.disabled = true;
    const originalText = generatePdfBtn.innerHTML;
    generatePdfBtn.innerHTML = '<span class="btn-icon" aria-hidden="true">⏳</span>Preparing PDF...';
    try {
      const { jsPDF } = await import('./pdf-export.js');
      const doc = new jsPDF({ unit: 'mm', format: 'a4' });
      const totals = calculateTotals();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const accentPalette = {
        '37,99,235': [37, 99, 235], '15,118,110': [15, 118, 110],
        '109,40,217': [109, 40, 217], '51,65,85': [51, 65, 85],
        '190,18,60': [190, 18, 60], '180,83,9': [180, 83, 9]
      };
      const accentRgb = accentPalette[invoiceColor.value] || [37, 99, 235];
      const modernLayout = invoiceTemplate.value === 'modern';
      const minimalLayout = invoiceTemplate.value === 'minimal';
      const left = 16;
      const right = pageWidth - 16;
      const typeLabel = ({ invoice: 'INVOICE', estimate: 'ESTIMATE', quote: 'QUOTE', proforma: 'PRO FORMA INVOICE' })[documentType.value] || 'INVOICE';
      const safeText = value => String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
      const formatPdfCurrency = amount => new Intl.NumberFormat('en-US', {
        style: 'currency', currency: currency.value, currencyDisplay: 'code'
      }).format(amount).replace(/\u00a0/g, ' ');
      let y = 18;
      const addPage = () => {
        doc.addPage();
        y = 18;
        if (modernLayout) {
          doc.setFillColor(...accentRgb);
          doc.rect(0, 0, pageWidth, 34, 'F');
          doc.setTextColor(255, 255, 255);
        } else {
          doc.setTextColor(...(minimalLayout ? [31, 41, 55] : accentRgb));
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(18);
        doc.text(typeLabel, left, y);
        doc.setTextColor(31, 41, 55);
        y += 12;
        drawTableHeader();
      };
      const ensureSpace = (height) => {
        if (y + height > pageHeight - 22) addPage();
      };
      const writeWrapped = (text, x, width, size = 9, lineHeight = 4.5) => {
        doc.setFontSize(size);
        const lines = doc.splitTextToSize(safeText(text), width);
        for (const line of lines) {
          ensureSpace(lineHeight);
          doc.text(line, x, y);
          y += lineHeight;
        }
      };
      const drawTableHeader = () => {
        if (modernLayout) {
          doc.setFillColor(...accentRgb);
          doc.rect(left - 2, y - 5, right - left + 4, 10, 'F');
          doc.setTextColor(255, 255, 255);
        } else {
          doc.setTextColor(...(minimalLayout ? [55, 65, 81] : accentRgb));
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.text('Description', left, y);
        doc.text('Qty', 128, y, { align: 'right' });
        doc.text('Rate', 158, y, { align: 'right' });
        doc.text('Amount', right, y, { align: 'right' });
        if (!modernLayout) {
          doc.setDrawColor(...(minimalLayout ? [156, 163, 175] : accentRgb));
          doc.line(left, y + 2, right, y + 2);
        }
        doc.setTextColor(31, 41, 55);
        y += 8;
      };

      if (modernLayout) {
        doc.setFillColor(...accentRgb);
        doc.rect(0, 0, pageWidth, 44, 'F');
        doc.setTextColor(255, 255, 255);
      } else {
        doc.setTextColor(...(minimalLayout ? [31, 41, 55] : accentRgb));
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      if (logoDataUrl) {
        const logoFormat = logoDataUrl.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
        const logoImage = new Image();
        await new Promise((resolve, reject) => {
          logoImage.onload = resolve;
          logoImage.onerror = () => reject(new Error('The selected logo could not be embedded in the PDF.'));
          logoImage.src = logoDataUrl;
        });
        const logoScale = Math.min(28 / logoImage.naturalWidth, 18 / logoImage.naturalHeight);
        const logoWidth = logoImage.naturalWidth * logoScale;
        const logoHeight = logoImage.naturalHeight * logoScale;
        doc.addImage(logoDataUrl, logoFormat, left, 18 - logoHeight, logoWidth, logoHeight);
      }
      doc.text(typeLabel, logoDataUrl ? left + 34 : left, y);
      // Keep the document number on its own row: long IDs must never collide
      // with long document labels such as "PRO FORMA INVOICE".
      y += 9;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const documentNumberText = `Document number: ${safeText(invoiceNumber.value || 'INV-001')}`;
      const numberLines = doc.splitTextToSize(documentNumberText, 105);
      doc.text(numberLines, right, y, { align: 'right' });
      y += Math.max(7, numberLines.length * 4.5);
      doc.text(`Date: ${invoiceDate.value}`, right, y, { align: 'right' });
      y += 5;
      doc.text(`${documentType.value === 'invoice' ? 'Due' : 'Valid until'}: ${dueDate.value}`, right, y, { align: 'right' });
      y += 12;
      if (!modernLayout && !minimalLayout) {
        doc.setDrawColor(...accentRgb);
        doc.setLineWidth(0.8);
        doc.line(left, y - 5, right, y - 5);
      }
      doc.setTextColor(31, 41, 55);

      doc.setFont('helvetica', 'normal');
      const fromLines = [
        fromCompany.value, fromAddress.value,
        fromEmail.value ? `Email: ${fromEmail.value}` : '',
        fromPhone.value ? `Phone: ${fromPhone.value}` : ''
      ].filter(Boolean).flatMap(value => String(value).split(/\r?\n/));
      const toLines = [
        toCompany.value, toAddress.value,
        toEmail.value ? `Email: ${toEmail.value}` : '',
        toPhone.value ? `Phone: ${toPhone.value}` : ''
      ].filter(Boolean).flatMap(value => String(value).split(/\r?\n/));
      const fromWrapped = fromLines.map(line => doc.splitTextToSize(safeText(line), 82));
      const toWrapped = toLines.map(line => doc.splitTextToSize(safeText(line), 82));
      const partyLineCount = Math.max(
        fromWrapped.reduce((sum, lines) => sum + lines.length, 0),
        toWrapped.reduce((sum, lines) => sum + lines.length, 0)
      );
      ensureSpace(partyLineCount * 4.5 + 24);
      doc.setFont('helvetica', 'bold');
      doc.text('FROM', left, y);
      doc.text('BILL TO', 108, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      let fromY = y;
      fromWrapped.forEach(lines => {
        if (lines.length) {
          doc.text(lines, left, fromY);
          fromY += lines.length * 4.5;
        }
      });
      let toY = y;
      toWrapped.forEach(lines => {
        if (lines.length) {
          doc.text(lines, 108, toY);
          toY += lines.length * 4.5;
        }
      });
      y = Math.max(fromY, toY) + 8;
      drawTableHeader();

      for (const item of totals.items) {
        const descriptionLines = doc.splitTextToSize(safeText(item.description || '—'), 82);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        descriptionLines.forEach((line, lineIndex) => {
          ensureSpace(5);
          doc.text(line, left, y);
          if (lineIndex === 0) {
            doc.text(String(item.quantity), 112, y, { align: 'right' });
            doc.text(formatPdfCurrency(item.rate), 153, y, { align: 'right' });
            doc.text(formatPdfCurrency(item.amount), right, y, { align: 'right' });
          }
          y += 4.5;
        });
        y += 2;
      }

      ensureSpace(48);
      y += 4;
      doc.line(112, y, right, y);
      y += 7;
      const addTotal = (label, amount, bold = false) => {
        doc.setFont('helvetica', bold ? 'bold' : 'normal');
        doc.setFontSize(9);
        if (bold) doc.setTextColor(...(minimalLayout ? [31, 41, 55] : accentRgb));
        else doc.setTextColor(55, 65, 81);
        doc.text(label, 125, y);
        doc.text(formatPdfCurrency(amount), right, y, { align: 'right' });
        doc.setTextColor(31, 41, 55);
        y += 6;
      };
      addTotal('Subtotal', totals.subtotal);
      if (totals.discountAmount > 0) addTotal(`Discount (${discountRate.value}%)`, -totals.discountAmount);
      if (totals.taxAmount > 0) addTotal(`Tax (${taxRate.value}%)`, totals.taxAmount);
      addTotal(documentType.value === 'invoice' ? 'Total due' : 'Estimated total', totals.total, true);
      if (totals.amountPaid > 0) {
        addTotal('Amount paid', totals.amountPaid);
        addTotal(totals.creditBalance > 0 ? 'Credit balance' : 'Balance due', totals.creditBalance > 0 ? totals.creditBalance : totals.balanceDue, true);
      }
      if (paymentTerms.value || notes.value) {
        y += 5;
        if (paymentTerms.value) {
          doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text('Payment terms', left, y); y += 5;
          doc.setFont('helvetica', 'normal'); writeWrapped(paymentTerms.value, left, 175);
        }
        if (notes.value) {
          ensureSpace(10);
          y += 3;
          doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text('Notes', left, y); y += 5;
          doc.setFont('helvetica', 'normal'); writeWrapped(notes.value, left, 175);
        }
      }

      const pages = doc.internal.getNumberOfPages();
      for (let page = 1; page <= pages; page++) {
        doc.setPage(page);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(120);
        doc.text(`Page ${page} of ${pages}`, right, pageHeight - 8, { align: 'right' });
      }
      const filenamePart = (invoiceNumber.value || 'draft').replace(/[^a-z0-9_-]+/gi, '-').replace(/^-+|-+$/g, '') || 'draft';
      doc.save(`${documentType.value}-${filenamePart}.pdf`);
      showStatus(`${typeLabel.charAt(0) + typeLabel.slice(1).toLowerCase()} PDF generated successfully.`);
      window.simpleOnlineToolAnalytics?.trackComplete('generate_pdf');
      window.simpleOnlineToolAnalytics?.trackAction('download');
    } catch (error) {
      console.error('PDF generation failed:', error);
      const detail = error instanceof Error ? error.message : 'Unknown PDF export error';
      showStatus(`PDF generation failed: ${detail}. Check the invoice values and try again.`, true);
    } finally {
      generatePdfBtn.disabled = false;
      generatePdfBtn.innerHTML = originalText;
    }
  }

  // Initialize with responsive zoom settings  
  if (window.innerWidth <= 767) {
    currentZoom = 80; // Default to 80% on mobile
  } else {
    currentZoom = 100; // Full size on desktop
  }
  
  // Initialize preview
  updatePreview();
  updateZoom();

  console.log('Invoice Generator tool initialized successfully');
}

// Cleanup function for tool hot-swapping
export function cleanup() {
  // Clear any active timeouts
  if (window.invoiceGeneratorTimeout) {
    clearTimeout(window.invoiceGeneratorTimeout);
    window.invoiceGeneratorTimeout = null;
  }
  
  // Remove global references
  delete window.invoiceGeneratorData;
  
  console.log('Invoice Generator tool cleaned up successfully');
}