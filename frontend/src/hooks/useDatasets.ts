import { useCallback, useEffect, useState } from 'react';
import apiClient from '../lib/api';
import { DatasetSummary, DatasetPreview } from '../types/dataset';
import { useAuth } from '../context/AuthContext';

interface UseDatasetsResult {
    loading: boolean;
    error: string | null;
    datasets: DatasetSummary[];
    selectedDataset: DatasetPreview | null;
    previewDataset: (id: string) => Promise<void>;
    clearPreview: () => void;
    uploadDataset: (file: File, name: string, description?: string) => Promise<void>;
    refresh: () => Promise<void>;
}

export default function useDatasets(): UseDatasetsResult {
    const [datasets, setDatasets] = useState<DatasetSummary[]>([]);
    const [selectedDataset, setSelectedDataset] = useState<DatasetPreview | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { token, initializing } = useAuth();

    const fetchDatasets = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await apiClient.get('/datasets', {
                params: { limit: 6 },
            });
            const response = data?.data ?? data;
            setDatasets(
                (response?.data ?? []).map((item: any) => ({
                    id: item.id,
                    name: item.name,
                    description: item.description,
                    rows: item.analysis?.rows ?? item.preview?.length ?? 0,
                    columns: item.analysis?.columns ?? (item.preview?.[0] ? Object.keys(item.preview[0]).length : 0),
                    updatedAt: item.updatedAt,
                }))
            );
        } catch (err) {
            setError('No se pudieron cargar los datasets');
            setDatasets([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const previewDataset = useCallback(async (id: string) => {
        setError(null);
        try {
            const { data } = await apiClient.get(`/datasets/${id}/preview`);
            setSelectedDataset(data?.data ?? data);
        } catch (err) {
            setError('No se pudo obtener la vista previa');
        }
    }, []);

    const clearPreview = useCallback(() => {
        setSelectedDataset(null);
    }, []);

    const uploadDataset = useCallback(async (file: File, name: string, description?: string) => {
        setLoading(true);
        setError(null);
        try {
            // 1. Create dataset metadata
            const createRes = await apiClient.post('/datasets', { name, description });
            const datasetId = createRes.data?.id ?? createRes.data?.data?.id;
            if (!datasetId) {
                throw new Error('No se pudo crear el registro del dataset');
            }

            // 2. Upload file
            const formData = new FormData();
            formData.append('file', file);
            await apiClient.post(`/datasets/${datasetId}/upload`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            // 3. Refresh list
            await fetchDatasets();
        } catch (err: any) {
            const msg = err.response?.data?.message ?? err.message ?? 'Error al subir archivo';
            setError(Array.isArray(msg) ? msg.join(', ') : msg);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [fetchDatasets]);

    useEffect(() => {
        if (initializing) {
            return;
        }

        if (!token) {
            setDatasets([]);
            setSelectedDataset(null);
            setLoading(false);
            return;
        }

        fetchDatasets();
    }, [token, initializing, fetchDatasets]);

    return {
        loading,
        error,
        datasets,
        selectedDataset,
        previewDataset,
        clearPreview,
        uploadDataset,
        refresh: fetchDatasets,
    };
}
