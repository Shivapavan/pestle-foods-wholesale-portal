import React, { useRef, useState, useCallback } from 'react';
import { Upload, X, FileSpreadsheet, FileText, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import * as XLSX from 'xlsx';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import { Product } from '../../types';

// Worker setup — Vite resolves this via import.meta.url at build time
GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).href;

interface ParsedRow {
  rawName: string;
  addQty: number;
  matchedProduct: Product | null;
  newTotal: number;
}

interface StockImportModalProps {
  products: Product[];
  onApply: (updates: Array<{ productId: string; addQty: number }>) => void;
  onClose: () => void;
}

// ── Column detection (Excel/CSV) ─────────────────────────────────────────────
const NAME_COLS = ['product name', 'product', 'name', 'item', 'item name', 'description'];
const QTY_COLS  = ['quantity to add', 'quantity', 'qty', 'stock', 'cases', 'add', 'amount', 'count', 'new stock', 'incoming'];

function findCol(headers: string[], candidates: string[]): string | null {
  const norm = headers.map(h => h.toLowerCase().trim());
  for (const c of candidates) {
    const idx = norm.indexOf(c);
    if (idx !== -1) return headers[idx];
  }
  return null;
}

// ── Product matching ─────────────────────────────────────────────────────────
function matchProduct(name: string, products: Product[]): Product | null {
  const needle = name.toLowerCase().trim();
  return (
    products.find(p => p.name.toLowerCase().trim() === needle) ||
    products.find(p =>
      p.name.toLowerCase().includes(needle) || needle.includes(p.name.toLowerCase())
    ) ||
    null
  );
}

function buildRow(rawName: string, addQty: number, products: Product[]): ParsedRow {
  const matched = matchProduct(rawName, products);
  return { rawName, addQty, matchedProduct: matched, newTotal: matched ? matched.stock + addQty : addQty };
}

// ── Excel / CSV parser ───────────────────────────────────────────────────────
function parseExcel(buffer: ArrayBuffer, products: Product[]): ParsedRow[] | string {
  const wb = XLSX.read(new Uint8Array(buffer), { type: 'array' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const raw: string[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' }) as string[][];

  if (raw.length < 2) return 'File is empty or has no data rows.';

  const headers = raw[0].map(String);
  const nameCol = findCol(headers, NAME_COLS);
  const qtyCol  = findCol(headers, QTY_COLS);

  if (!nameCol) return `Can't find a product name column. Expected one of: ${NAME_COLS.slice(0, 4).join(', ')}.`;
  if (!qtyCol)  return `Can't find a quantity column. Expected one of: ${QTY_COLS.slice(0, 4).join(', ')}.`;

  const nameIdx = headers.indexOf(nameCol);
  const qtyIdx  = headers.indexOf(qtyCol);

  const rows = raw.slice(1)
    .filter(row => String(row[nameIdx] ?? '').trim())
    .map(row => buildRow(
      String(row[nameIdx] ?? '').trim(),
      Math.max(0, parseInt(String(row[qtyIdx] ?? '0')) || 0),
      products,
    ));

  return rows.length ? rows : 'No data rows found after the header.';
}

// ── PDF parser ───────────────────────────────────────────────────────────────
// Reconstructs lines from PDF text items using Y-coordinate grouping,
// then tries two patterns:
//   1. "Product Name  123"  — name + number on the same line
//   2. "Product Name"  /  "123"  — name line followed by a number-only line

async function parsePdf(buffer: ArrayBuffer, products: Product[]): Promise<ParsedRow[] | string> {
  const pdf = await getDocument({ data: new Uint8Array(buffer) }).promise;
  const allLines: string[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();

    // Group text items by rounded Y position to reconstruct visual lines.
    // PDF coordinate origin is bottom-left, so higher Y = higher on page → sort descending.
    const yMap = new Map<number, { x: number; str: string }[]>();
    for (const item of content.items as { str: string; transform: number[] }[]) {
      if (!item.str?.trim()) continue;
      const y = Math.round(item.transform[5]);
      if (!yMap.has(y)) yMap.set(y, []);
      yMap.get(y)!.push({ x: item.transform[4], str: item.str });
    }

    const pageLines = [...yMap.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([, items]) =>
        items.sort((a, b) => a.x - b.x).map(i => i.str).join(' ').trim()
      )
      .filter(Boolean);

    allLines.push(...pageLines);
  }

  if (!allLines.length) return 'No readable text found in the PDF. Scanned / image-only PDFs are not supported.';

  const rows: ParsedRow[] = [];

  // Pattern 1: "Some Product Name  42" — trailing number on same line
  const sameLineRe = /^(.+?)\s{1,}(\d+)\s*$|^(\d+)\s{1,}(.+)$/;

  for (let i = 0; i < allLines.length; i++) {
    const line = allLines[i].replace(/[:,;|]+/g, ' ').trim();
    const m = sameLineRe.exec(line);

    if (m) {
      const name = (m[1] ?? m[4]).trim();
      const qty  = parseInt(m[2] ?? m[3]);
      if (name && !isNaN(qty) && qty >= 0) {
        rows.push(buildRow(name, qty, products));
        continue;
      }
    }

    // Pattern 2: current line is plain text, next line is a bare number
    const nextLine = allLines[i + 1]?.trim();
    if (nextLine && /^\d+$/.test(nextLine)) {
      rows.push(buildRow(line, parseInt(nextLine), products));
      i++; // consume the number line
    }
  }

  if (!rows.length) {
    return 'Could not parse any product / quantity pairs from this PDF. Make sure each product name is followed by its quantity (on the same line or the line directly below).';
  }
  return rows;
}

// ── Template download ─────────────────────────────────────────────────────────
function downloadTemplate(products: Product[]): void {
  const rows = [
    ['Product Name', 'Quantity to Add'],
    ...products.slice(0, 5).map(p => [p.name, '']),
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 36 }, { wch: 18 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Stock Import');
  XLSX.writeFile(wb, 'pestle_stock_import_template.xlsx');
}

// ── Component ─────────────────────────────────────────────────────────────────
export const StockImportModal: React.FC<StockImportModalProps> = ({ products, onApply, onClose }) => {
  const [rows, setRows]         = useState<ParsedRow[]>([]);
  const [error, setError]       = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'excel' | 'pdf' | null>(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing]   = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(async (file: File) => {
    setError(null);
    setRows([]);
    setFileName(file.name);
    setParsing(true);

    const isPdf = file.name.toLowerCase().endsWith('.pdf');
    setFileType(isPdf ? 'pdf' : 'excel');

    try {
      const buffer = await file.arrayBuffer();
      const result = isPdf
        ? await parsePdf(buffer, products)
        : parseExcel(buffer, products);

      if (typeof result === 'string') setError(result);
      else setRows(result);
    } catch (err) {
      setError(`Failed to read the file. ${err instanceof Error ? err.message : 'Unknown error.'}`);
    } finally {
      setParsing(false);
    }
  }, [products]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const matchedRows = rows.filter(r => r.matchedProduct);
  const skippedRows = rows.filter(r => !r.matchedProduct);

  const handleApply = () => {
    onApply(matchedRows.map(r => ({ productId: r.matchedProduct!.id, addQty: r.addQty })));
    onClose();
  };

  const FileIcon = fileType === 'pdf' ? FileText : FileSpreadsheet;
  const fileIconColor = fileType === 'pdf' ? '#F87171' : '#818CF8';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(6px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="relative w-full max-w-2xl mx-4 rounded-2xl flex flex-col"
        style={{
          background: '#181926',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 32px 64px rgba(0,0,0,0.6)',
          maxHeight: '90vh',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' }}>
              <Upload size={18} style={{ color: '#818CF8' }} />
            </div>
            <div>
              <h2 className="text-[15px] font-bold text-white leading-none">Import Stock</h2>
              <p className="text-[11px] mt-1" style={{ color: 'rgba(148,163,184,0.6)' }}>Excel, CSV, or PDF — quantities are added to current stock</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 transition-colors" style={{ color: 'rgba(148,163,184,0.5)' }}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

          {/* Drop zone */}
          {!rows.length && !parsing && (
            <div
              className="rounded-xl border-2 border-dashed transition-colors cursor-pointer flex flex-col items-center justify-center gap-3 py-10"
              style={{
                borderColor: dragging ? '#6366F1' : 'rgba(255,255,255,0.1)',
                background:  dragging ? 'rgba(99,102,241,0.06)' : 'rgba(255,255,255,0.02)',
              }}
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
            >
              <div className="flex gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: 'rgba(99,102,241,0.12)' }}>
                  <FileSpreadsheet size={20} style={{ color: '#818CF8' }} />
                </div>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: 'rgba(239,68,68,0.1)' }}>
                  <FileText size={20} style={{ color: '#F87171' }} />
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-white">Drop your file here</p>
                <p className="text-xs mt-1" style={{ color: 'rgba(148,163,184,0.5)' }}>
                  .xlsx · .xls · .csv · .pdf supported
                </p>
              </div>
              <input
                ref={inputRef}
                type="file"
                accept=".xlsx,.xls,.csv,.pdf"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          )}

          {/* Parsing spinner */}
          {parsing && (
            <div className="flex flex-col items-center justify-center gap-3 py-14">
              <div
                className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: 'rgba(99,102,241,0.4)', borderTopColor: '#6366F1' }}
              />
              <p className="text-sm font-medium" style={{ color: 'rgba(148,163,184,0.6)' }}>
                Reading {fileType === 'pdf' ? 'PDF' : 'spreadsheet'}…
              </p>
            </div>
          )}

          {/* Format hints */}
          {!rows.length && !parsing && (
            <div className="grid grid-cols-2 gap-3">
              {/* Excel hint */}
              <div className="rounded-xl p-4 flex gap-3" style={{ background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.15)' }}>
                <FileSpreadsheet size={14} className="flex-shrink-0 mt-0.5" style={{ color: '#818CF8' }} />
                <div className="text-[11px]" style={{ color: 'rgba(148,163,184,0.7)' }}>
                  <p className="font-semibold text-white mb-1">Excel / CSV</p>
                  <p>Columns: <span style={{ color: '#818CF8' }}>Product Name</span> + <span style={{ color: '#818CF8' }}>Quantity to Add</span></p>
                  <button
                    onClick={e => { e.stopPropagation(); downloadTemplate(products); }}
                    className="mt-1.5 text-[10px] font-bold underline underline-offset-2"
                    style={{ color: '#6366F1' }}
                  >
                    Download template
                  </button>
                </div>
              </div>

              {/* PDF hint */}
              <div className="rounded-xl p-4 flex gap-3" style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)' }}>
                <FileText size={14} className="flex-shrink-0 mt-0.5" style={{ color: '#F87171' }} />
                <div className="text-[11px]" style={{ color: 'rgba(148,163,184,0.7)' }}>
                  <p className="font-semibold text-white mb-1">PDF</p>
                  <p>Each row: product name followed by quantity on the same line or the line below</p>
                  <p className="mt-1 font-mono text-[9px] leading-relaxed" style={{ color: 'rgba(148,163,184,0.45)' }}>
                    Yellow Onion Jumbo  100{'\n'}
                    Fresh Ginger  50
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Error */}
          {error && !parsing && (
            <div className="rounded-xl p-4 flex gap-3" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <AlertTriangle size={15} className="flex-shrink-0 mt-0.5" style={{ color: '#F87171' }} />
              <div>
                <p className="text-[12px]" style={{ color: '#F87171' }}>{error}</p>
                <button
                  onClick={() => { setError(null); setFileName(null); setFileType(null); }}
                  className="text-[11px] mt-1.5 underline underline-offset-2"
                  style={{ color: 'rgba(148,163,184,0.4)' }}
                >
                  Try a different file
                </button>
              </div>
            </div>
          )}

          {/* Preview table */}
          {rows.length > 0 && (
            <>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileIcon size={14} style={{ color: fileIconColor }} />
                  <p className="text-[13px] font-semibold" style={{ color: 'rgba(148,163,184,0.7)' }}>
                    {fileName}
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full" style={{ background: 'rgba(52,211,153,0.12)', color: '#34D399' }}>
                    {matchedRows.length} matched
                  </span>
                  {skippedRows.length > 0 && (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full" style={{ background: 'rgba(245,158,11,0.1)', color: '#FCD34D' }}>
                      {skippedRows.length} skipped
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="grid grid-cols-[1fr_80px_80px_88px_28px] px-4 py-2.5 text-[10px] font-bold tracking-widest uppercase" style={{ background: 'rgba(255,255,255,0.04)', color: 'rgba(148,163,184,0.5)' }}>
                  <span>Product</span>
                  <span className="text-right">Current</span>
                  <span className="text-right">Adding</span>
                  <span className="text-right">New Total</span>
                  <span />
                </div>

                <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                  {rows.map((row, i) => {
                    const ok = !!row.matchedProduct;
                    return (
                      <div
                        key={i}
                        className="grid grid-cols-[1fr_80px_80px_88px_28px] px-4 py-3 items-center text-[12px]"
                        style={{ background: ok ? 'transparent' : 'rgba(245,158,11,0.04)' }}
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-white truncate leading-none">
                            {ok ? row.matchedProduct!.name : row.rawName}
                          </p>
                          {!ok && (
                            <p className="text-[10px] mt-0.5 truncate" style={{ color: 'rgba(245,158,11,0.8)' }}>
                              No match — "{row.rawName}"
                            </p>
                          )}
                        </div>
                        <span className="text-right font-mono" style={{ color: ok ? 'rgba(148,163,184,0.6)' : 'rgba(148,163,184,0.25)' }}>
                          {ok ? row.matchedProduct!.stock : '—'}
                        </span>
                        <span className="text-right font-mono font-semibold" style={{ color: ok ? '#6EE7B7' : 'rgba(148,163,184,0.25)' }}>
                          +{row.addQty}
                        </span>
                        <span className="text-right font-mono font-bold" style={{ color: ok ? '#FFFFFF' : 'rgba(148,163,184,0.25)' }}>
                          {ok ? row.newTotal : '—'}
                        </span>
                        <div className="flex justify-end">
                          {ok
                            ? <CheckCircle size={14} style={{ color: '#34D399' }} />
                            : <AlertTriangle size={14} style={{ color: '#FCD34D' }} />
                          }
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={() => { setRows([]); setFileName(null); setFileType(null); setError(null); }}
                className="text-[11px] underline underline-offset-2"
                style={{ color: 'rgba(148,163,184,0.4)' }}
              >
                Upload a different file
              </button>
            </>
          )}

          {/* PDF tip when showing results */}
          {rows.length > 0 && fileType === 'pdf' && skippedRows.length > 0 && (
            <div className="rounded-xl p-3.5 flex gap-3" style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)' }}>
              <Info size={13} className="flex-shrink-0 mt-0.5" style={{ color: '#FCD34D' }} />
              <p className="text-[11px]" style={{ color: 'rgba(245,158,11,0.8)' }}>
                Skipped rows could not be matched. PDF parsing works best when product names match the catalog exactly. Try the Excel template for guaranteed matching.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        {rows.length > 0 && (
          <div
            className="px-6 py-4 flex items-center justify-between gap-3"
            style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
          >
            <p className="text-[11px]" style={{ color: 'rgba(148,163,184,0.4)' }}>
              {skippedRows.length > 0
                ? `${skippedRows.length} row${skippedRows.length > 1 ? 's' : ''} skipped — no catalog match`
                : 'All rows matched — ready to apply'}
            </p>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-[12px] font-medium"
                style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(148,163,184,0.7)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                Cancel
              </button>
              <button
                onClick={handleApply}
                disabled={matchedRows.length === 0}
                className="px-5 py-2 rounded-xl text-[12px] font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: matchedRows.length > 0 ? 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)' : 'rgba(99,102,241,0.2)',
                  color: '#fff',
                  boxShadow: matchedRows.length > 0 ? '0 4px 12px rgba(99,102,241,0.35)' : 'none',
                }}
              >
                Apply {matchedRows.length} Update{matchedRows.length !== 1 ? 's' : ''}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
