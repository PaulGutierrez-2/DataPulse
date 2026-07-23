import { useState } from 'react';
import { AdjustmentsHorizontalIcon, ChartBarSquareIcon } from '@heroicons/react/24/outline';
import AppShell from '../components/layout/AppShell';
import DashboardCard from '../components/analytics/DashboardCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import CreateDashboardModal from '../components/common/CreateDashboardModal';
import useDashboards from '../hooks/useDashboards';
import useDatasets from '../hooks/useDatasets';
import { formatDate } from '../lib/format';

export default function Dashboards() {
  const { dashboards, loading, error, refresh, createDashboard } = useDashboards();
  const { datasets } = useDatasets();
  const [search, setSearch] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const visibleDashboards = dashboards.filter((dashboard) =>
    dashboard.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async (title: string, description: string, datasetId: string, widgets: any[]) => {
    setIsCreating(true);
    try {
      await createDashboard(title, description, datasetId, widgets);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <AppShell>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-primary-300">Dashboards</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">Visualiza KPIs críticos en segundos</h1>
          <p className="mt-2 text-sm text-slate-400">
            Cada dashboard se genera a partir de las recomendaciones automáticas y se actualiza al subir nuevos datos.
          </p>
        </div>
        <button 
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-400"
        >
          <ChartBarSquareIcon className="h-5 w-5" />
          Crear dashboard
        </button>
      </header>

      <CreateDashboardModal 
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreate={handleCreate}
        loading={isCreating}
        datasets={datasets}
      />

      <section className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <AdjustmentsHorizontalIcon className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-slate-500" />
          <input
            className="w-full rounded-md border border-slate-700 bg-slate-900 py-2 pl-10 pr-3 text-sm text-slate-200 placeholder:text-slate-500 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            placeholder="Buscar dashboard..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <button
          type="button"
          onClick={refresh}
          className="rounded-md border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:border-primary-500 hover:text-primary-200"
        >
          Actualizar lista
        </button>
      </section>

      {loading && <LoadingSpinner />}
      {error && <ErrorMessage message={error} onRetry={refresh} />}

      <section className="mt-8 grid gap-5 md:grid-cols-2">
        {visibleDashboards.map((dashboard) => (
          <DashboardCard key={dashboard.id} dashboard={{ ...dashboard, updatedAt: formatDate(dashboard.updatedAt) }} />
        ))}
        {!loading && visibleDashboards.length === 0 && (
          <div className="col-span-full rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
            No se encontraron dashboards con el criterio de búsqueda actual.
          </div>
        )}
      </section>
    </AppShell>
  );
}
