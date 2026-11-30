import { useCallback, useEffect, useState } from 'react';
import api from '../api/axiosClient';

export const PAGE_LIMIT = 8;

export default function useProductSearch({
  q = '',
  category = '',
  status = '',
  page = 1,
  limit = PAGE_LIMIT,
} = {}) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError('');

      const params = {
        page,
        limit,
      };
      if (q) params.q = q;
      if (category) params.category = category;
      if (status) params.status = status;

      try {
        const res = await api.get('/products', {
          params,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setData(res.data.data || []);
        setTotal(Number(res.data.total) || 0);
      } catch (err) {
        if (
          controller.signal.aborted ||
          err.code === 'ERR_CANCELED' ||
          err.name === 'CanceledError'
        ) {
          return;
        }
        setError(err.response?.data?.message || 'Không thể tải danh sách sản phẩm');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadTick]);

  return { data, total, loading, error, refetch };
}
