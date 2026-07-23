import React, { useState, useEffect } from 'react';
import { XMarkIcon, ChartBarSquareIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from './LoadingSpinner';
import { DatasetSummary } from '../../types/dataset';
import apiClient from '../../lib/api';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (title: string, description: string, datasetId: string, widgets: any[]) => Promise<void>;
  loading: boolean;
  datasets: DatasetSummary[];
}

export default function CreateDashboardModal({ isOpen, onClose, onCreate, loading, datasets }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [datasetId, setDatasetId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setDescription('');
      setDatasetId(datasets[0]?.id ?? '');
      setError(null);
      setGenerating(false);
    }
  }, [isOpen, datasets]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !datasetId) return;

    setGenerating(true);
    setError(null);

    try {
      // 1. Fetch dataset preview to detect columns and auto-generate widgets
      const { data: previewData } = await apiClient.get(`/datasets/${datasetId}/preview`);
      const preview = previewData?.preview ?? [];
      const analysis = previewData?.analysis ?? {};

      const widgets: any[] = [];
      const firstRow = preview[0] || {};
      const columns = Object.keys(firstRow);

      // Identify column types
      const numericCol = columns.find(col => typeof firstRow[col] === 'number');
      const stringCol = columns.find(col => typeof firstRow[col] === 'string' && col.toLowerCase() !== 'id');

      // Widget 1: Row Count KPI
      widgets.push({
        id: `widget_kpi_${Date.now()}_1`,
        type: 'kpi',
        title: 'Total Registros',
        config: {
          value: analysis?.rows ?? preview.length,
          label: 'Filas procesadas',
          icon: 'document'
        },
        position: { x: 0, y: 0, w: 6, h: 3 }
      });

      // Widget 2: Custom auto-detected Chart
      if (numericCol && stringCol) {
        widgets.push({
          id: `widget_chart_${Date.now()}_2`,
          type: 'chart',
          title: `Tendencia de ${numericCol} por ${stringCol}`,
          config: {
            xAxis: stringCol,
            yAxis: numericCol,
            chartType: 'bar',
            data: preview.slice(0, 10).map((row: any) => ({
              label: String(row[stringCol] || ''),
              value: Number(row[numericCol] || 0)
            }))
          },
          position: { x: 0, y: 3, w: 12, h: 6 }
        });
      } else {
        // Fallback chart or KPI
        widgets.push({
          id: `widget_kpi_${Date.now()}_2`,
          type: 'kpi',
          title: 'Total Columnas',
          config: {
            value: analysis?.columns ?? columns.length,
            label: 'Columnas estructuradas',
            icon: 'grid'
          },
          position: { x: 6, y: 0, w: 6, h: 3 }
        });
      }

      // Widget 3: Data Table Widget
      widgets.push({
        id: `widget_table_${Date.now()}_3`,
        type: 'table',
        title: 'Vista previa de datos',
        config: {
          columns: columns.slice(0, 5),
          rows: preview.slice(0, 5)
        },
        position: { x: 0, y: 9, w: 12, h: 6 }
      });

      // 2. Submit dashboard creation request
      await onCreate(title.trim(), description.trim(), datasetId, widgets);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message ?? err.message ?? 'Error al generar el dashboard');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl transition-all">
        <button
          onClick={onClose}
          disabled={loading || generating}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-200 disabled:opacity-50"
        >
          <XMarkIcon className="h-6 w-6" />
        </button>

        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <ChartBarSquareIcon className="h-6 w-6 text-primary-400" />
          Crear Dashboard Inteligente
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Crea visualizaciones automáticas asociando un dataset estructurado.
        </p>

        {error && (
          <div className="mt-4 rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Título del Dashboard *
            </label>
            <input
              type="text"
              required
              disabled={loading || generating}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Reporte Mensual de Ventas"
              className="mt-2 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Descripción
            </label>
            <textarea
              disabled={loading || generating}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Breve explicación sobre qué KPIs analiza este reporte..."
              rows={3}
              className="mt-2 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:opacity-50 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Dataset Asociado *
            </label>
            {datasets.length === 0 ? (
              <p className="mt-2 text-sm text-red-400">
                No tienes datasets subidos todavía. Primero sube un Excel/CSV.
              </p>
            ) : (
              <select
                required
                disabled={loading || generating}
                value={datasetId}
                onChange={(e) => setDatasetId(e.target.value)}
                className="mt-2 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:opacity-50"
              >
                {datasets.map((ds) => (
                  <option key={ds.id} value={ds.id}>
                    {ds.name} ({ds.rows} filas, {ds.columns} col)
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={loading || generating}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || generating || datasets.length === 0 || !title.trim() || !datasetId}
              className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-400 transition disabled:opacity-50"
            >
              {loading || generating ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creando y Analizando...
                </>
              ) : (
                'Crear Dashboard'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
