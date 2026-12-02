// Isolated PDF export dependency. The tool build emits this as a separate
// hashed entry point so jsPDF is downloaded only when a PDF is requested.
export { jsPDF } from 'jspdf';
