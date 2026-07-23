import { XMarkIcon, Square3Stack3DIcon, DocumentIcon, TableCellsIcon } from '@heroicons/react/24/outline';
import { DatasetPreview } from '../../types/dataset';
import { formatBytes } from '../../lib/format';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  dataset: DatasetPreview | null;
}

export default function DatasetPreviewModal({ isOpen, onClose, dataset }: Props) {
  if (!isOpen || !dataset) return null;

  const { preview = [], analysis, fileMetadata } = dataset;
  const firstRow = preview[0] || {};
  const columns = Object.keys(firstRow);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl max-h-[85vh] flex flex-col rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl transition-all overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-slate-800 p-6">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Square3Stack3DIcon className="h-6 w-6 text-primary-400" />
              Resumen del Dataset
            </h2>
            {fileMetadata && (
              <p className="mt-1 text-xs text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
                <span>Archivo: <strong className="text-slate-350">{fileMetadata.originalName}</strong></span>
                <span>Tamaño: <strong className="text-slate-350">{formatBytes ? formatBytes(fileMetadata.size) : `${(fileMetadata.size / 1024).toFixed(1)} KB`}</strong></span>
                <span>Tipo: <strong className="text-slate-350">{fileMetadata.mimeType}</strong></span>
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* AI Summary Block */}
          {analysis?.summary && (
            <section className="rounded-xl border border-primary-500/10 bg-gradient-to-br from-primary-500/10 via-slate-950/50 to-slate-950 p-5 shadow-inner">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-primary-350 flex items-center gap-2">
                <DocumentIcon className="h-4 w-4" />
                Análisis de Negocio Inteligente (AI)
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                {analysis.summary}
              </p>
            </section>
          )}

          {/* Quick Metrics */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
              <span className="block text-xs font-semibold text-slate-450 uppercase">Filas Totales</span>
              <span className="block text-2xl font-bold text-white mt-1">{(analysis?.rows ?? preview.length).toLocaleString()}</span>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
              <span className="block text-xs font-semibold text-slate-450 uppercase">Columnas</span>
              <span className="block text-2xl font-bold text-white mt-1">{(analysis?.columns ?? columns.length).toLocaleString()}</span>
            </div>
            {analysis?.columnAnalysis && (
              <>
                <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
                  <span className="block text-xs font-semibold text-slate-450 uppercase">Columnas Numéricas</span>
                  <span className="block text-2xl font-bold text-white mt-1">
                    {analysis.columnAnalysis.filter(col => col.detectedType === 'number').length}
                  </span>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
                  <span className="block text-xs font-semibold text-slate-450 uppercase">Columnas de Texto</span>
                  <span className="block text-2xl font-bold text-white mt-1">
                    {analysis.columnAnalysis.filter(col => col.detectedType === 'string').length}
                  </span>
                </div>
              </>
            )}
          </section>

          {/* Grid Preview / Excel Rows */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <TableCellsIcon className="h-4 w-4 text-primary-400" />
              Vista Previa de la Tabla (Primeros registros)
            </h3>
            {preview.length === 0 ? (
              <p className="text-sm text-slate-500 italic">No hay filas de muestra disponibles.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/20 max-h-64">
                <table className="min-w-full divide-y divide-slate-800/80 text-left text-xs">
                  <thead className="bg-slate-900/60 sticky top-0 uppercase font-semibold text-slate-400">
                    <tr>
                      {columns.map((col, idx) => (
                        <th key={idx} className="px-4 py-3">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50 text-slate-300">
                    {preview.map((row, rowIdx) => (
                      <tr key={rowIdx} className="hover:bg-slate-900/20 transition-colors">
                        {columns.map((col, colIdx) => (
                          <td key={colIdx} className="px-4 py-3 truncate max-w-[180px]">
                            {row[col] !== null && row[col] !== undefined ? String(row[col]) : '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Detailed Column Analysis */}
          {analysis?.columnAnalysis && analysis.columnAnalysis.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                Estructura y Tipos de Datos
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {analysis.columnAnalysis.map((col, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-800/60 bg-slate-950/15 p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-slate-200">{col.name}</span>
                        <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {col.detectedType}
                        </span>
                      </div>
                      {col.statistics && Object.keys(col.statistics).length > 0 && (
                        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-400">
                          {Object.entries(col.statistics).map(([statName, statVal]) => (
                            <span key={statName} className="truncate">
                              {statName}: <strong className="text-slate-300">{statVal ?? '—'}</strong>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Footer */}
        <footer className="border-t border-slate-800 p-6 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-lg bg-slate-800 hover:bg-slate-700 transition px-5 py-2.5 text-sm font-semibold text-white"
          >
            Cerrar Resumen
          </button>
        </footer>
      </div>
    </div>
  );
}
