import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeftIcon, CalendarIcon, InboxStackIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import AppShell from '../components/layout/AppShell';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import useDashboards from '../hooks/useDashboards';
import { formatDate } from '../lib/format';

interface Widget {
  id: string;
  type: 'chart' | 'kpi' | 'table' | 'text';
  title: string;
  config?: any;
  position?: { x: number; y: number; w: number; h: number };
}

export default function DashboardDetail() {
  const { id } = useParams<{ id: string }>();
  const { getDashboard } = useDashboards();
  const [dashboard, setDashboard] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getDashboard(id);
      setDashboard(data);
    } catch (err: any) {
      setError('No se pudo cargar el detalle del dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  if (loading) {
    return (
      <AppShell>
        <LoadingSpinner />
      </AppShell>
    );
  }

  if (error || !dashboard) {
    return (
      <AppShell>
        <ErrorMessage message={error || 'Dashboard no encontrado'} onRetry={fetchDetail} />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <header className="border-b border-slate-800 pb-6">
        <Link
          to="/dashboards"
          className="inline-flex items-center gap-2 text-sm text-primary-300 hover:text-primary-200 transition"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Volver a Dashboards
        </Link>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">{dashboard.title}</h1>
            {dashboard.description && <p className="mt-2 text-sm text-slate-400">{dashboard.description}</p>}
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-400 bg-slate-900/60 border border-slate-800 px-4 py-2 rounded-xl">
            <span className="flex items-center gap-1.5">
              <InboxStackIcon className="h-4 w-4 text-primary-400" />
              Dataset: {dashboard.dataset?.name || 'Dataset'}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarIcon className="h-4 w-4 text-primary-400" />
              Actualizado: {formatDate(dashboard.updatedAt)}
            </span>
          </div>
        </div>
      </header>

      {/* Grid de Widgets */}
      <main className="mt-8 grid gap-6 md:grid-cols-12">
        {dashboard.widgets && dashboard.widgets.length > 0 ? (
          dashboard.widgets.map((widget: Widget) => (
            <div
              key={widget.id}
              className={`rounded-xl border border-slate-850 bg-slate-900/20 p-6 shadow-md transition-all hover:bg-slate-900/35 hover:border-slate-800/80 ${
                widget.type === 'kpi'
                  ? 'col-span-full sm:col-span-6'
                  : 'col-span-full'
              }`}
            >
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                {widget.type === 'chart' && <ChartBarIcon className="h-4 w-4 text-primary-400" />}
                {widget.title}
              </h3>
              {renderWidgetContent(widget)}
            </div>
          ))
        ) : (
          <div className="col-span-full rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
            Este dashboard no tiene widgets configurados.
          </div>
        )}
      </main>
    </AppShell>
  );
}

function renderWidgetContent(widget: Widget) {
  switch (widget.type) {
    case 'kpi':
      const kpiVal = widget.config?.value ?? '0';
      const kpiLabel = widget.config?.label ?? 'Métrica';
      return (
        <div className="flex flex-col">
          <span className="text-4xl font-extrabold text-white tracking-tight">
            {typeof kpiVal === 'number' ? kpiVal.toLocaleString() : kpiVal}
          </span>
          <span className="text-xs text-slate-400 mt-1 font-medium">{kpiLabel}</span>
        </div>
      );

    case 'chart':
      const chartData: any[] = widget.config?.data ?? [];
      if (chartData.length === 0) {
        return <p className="text-sm text-slate-500">Sin datos de gráfico disponibles.</p>;
      }

      const values = chartData.map((d) => d.value || 0);
      const maxValue = Math.max(...values, 1);

      return (
        <div className="w-full">
          {/* Custom SVG Bar Chart */}
          <div className="relative h-64 w-full flex items-end justify-between gap-2 border-b border-slate-800 pb-2">
            {chartData.map((item, idx) => {
              const heightPercent = ((item.value || 0) / maxValue) * 100;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-2 hidden group-hover:flex flex-col items-center pointer-events-none z-10">
                    <span className="bg-slate-950 border border-slate-800 text-white text-[10px] py-1 px-2.5 rounded-md shadow-xl whitespace-nowrap">
                      {item.label}: <strong className="text-primary-300">{(item.value || 0).toLocaleString()}</strong>
                    </span>
                    <div className="w-2 h-2 bg-slate-950 border-r border-b border-slate-800 rotate-45 -mt-1"></div>
                  </div>
                  {/* Bar */}
                  <div
                    style={{ height: `${Math.max(heightPercent, 2)}%` }}
                    className="w-full max-w-[40px] rounded-t-md bg-gradient-to-t from-primary-500/70 to-primary-400 hover:from-primary-400 hover:to-primary-300 transition-all duration-500 cursor-pointer shadow-lg shadow-primary-500/10"
                  />
                  {/* Label */}
                  <span className="text-[10px] text-slate-500 mt-2 truncate w-full text-center">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );

    case 'table':
      const tableColumns: string[] = widget.config?.columns ?? [];
      const tableRows: any[] = widget.config?.rows ?? [];

      if (tableRows.length === 0) {
        return <p className="text-sm text-slate-500">Sin datos en la tabla.</p>;
      }

      return (
        <div className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950/30">
          <table className="min-w-full divide-y divide-slate-800/80 text-left text-xs">
            <thead className="bg-slate-900/60 uppercase font-semibold text-slate-400">
              <tr>
                {tableColumns.map((col, idx) => (
                  <th key={idx} className="px-4 py-3">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-slate-300">
              {tableRows.map((row, rowIdx) => (
                <tr key={rowIdx} className="hover:bg-slate-900/20 transition-colors">
                  {tableColumns.map((col, colIdx) => (
                    <td key={colIdx} className="px-4 py-3 truncate max-w-[150px]">
                      {row[col] !== null && row[col] !== undefined ? String(row[col]) : '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'text':
      return <p className="text-sm text-slate-300">{widget.config?.content ?? ''}</p>;

    default:
      return null;
  }
}
