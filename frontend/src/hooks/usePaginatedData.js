import { useState, useEffect, useCallback } from 'react';
import api from '../lib/api';

export function usePaginatedData(endpoint, { search = '', filters = {}, limit = 10 } = {}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit, search: search || undefined, ...filters };
      Object.keys(params).forEach((k) => {
        if (params[k] === '' || params[k] === undefined) delete params[k];
      });
      const { data: res } = await api.get(endpoint, { params });
      setData(res.data || []);
      setTotalPages(res.totalPages || 1);
      setTotal(res.total || 0);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [endpoint, page, limit, search, JSON.stringify(filters)]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    setPage(1);
  }, [search, JSON.stringify(filters)]);

  return { data, loading, page, setPage, totalPages, total, refetch: fetchData };
}
