import { useCallback, useEffect, useState } from 'react';
import apiClient from '../lib/api';
import { DashboardSummary } from '../types/dashboard';
import { useAuth } from '../context/AuthContext';

interface UseDashboardsResult {
    loading: boolean;
    error: string | null;
    dashboards: DashboardSummary[];
    refresh: () => Promise<void>;
    createDashboard: (title: string, description: string, datasetId: string, widgets: any[]) => Promise<void>;
    getDashboard: (id: string) => Promise<any>;
}

export default function useDashboards(): UseDashboardsResult {
    const [dashboards, setDashboards] = useState<DashboardSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { token, initializing } = useAuth();

    const fetchDashboards = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await apiClient.get('/dashboards', {
                params: { limit: 6 },
            });
            const response = data?.data ?? data;
            setDashboards(
                (response?.data ?? []).map((item: any) => ({
                    id: item.id,
                    title: item.title,
                    description: item.description,
                    datasetId: item.dataset?.id ?? item.datasetId,
                    datasetName: item.dataset?.name ?? item.datasetName ?? 'Dataset',
                    widgets: item.widgets?.length ?? item.widgets ?? 0,
                    updatedAt: item.updatedAt,
                }))
            );
        } catch (err) {
            setError('No se pudieron cargar los dashboards');
            setDashboards([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const createDashboard = useCallback(async (title: string, description: string, datasetId: string, widgets: any[]) => {
        setLoading(true);
        setError(null);
        try {
            await apiClient.post('/dashboards', {
                title,
                description,
                datasetId,
                widgets,
            });
            await fetchDashboards();
        } catch (err: any) {
            setError(err.response?.data?.message ?? err.message ?? 'Error al crear el dashboard');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [fetchDashboards]);

    const getDashboard = useCallback(async (id: string) => {
        setError(null);
        try {
            const { data } = await apiClient.get(`/dashboards/${id}`);
            return data?.data ?? data;
        } catch (err: any) {
            setError('No se pudo cargar el dashboard');
            throw err;
        }
    }, []);

    useEffect(() => {
        if (initializing) {
            return;
        }

        if (!token) {
            setDashboards([]);
            setLoading(false);
            return;
        }

        fetchDashboards();
    }, [token, initializing, fetchDashboards]);

    return {
        loading,
        error,
        dashboards,
        refresh: fetchDashboards,
        createDashboard,
        getDashboard,
    };
}
