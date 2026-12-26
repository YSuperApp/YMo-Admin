import { useCallback, useEffect, useState } from 'react';

import type { Range } from '../constants/dashboard';
import { useAuth } from '../contexts/auth-context';
import { AuthApiError } from '../services/admin-auth';
import { getOverview, type Overview } from '../services/admin-overview';

export function useAdminOverview(range: Range) {
  const [data, setData] = useState<Overview | null>(null); const [error, setError] = useState('');
  const [loading, setLoading] = useState(true); const [revision, setRevision] = useState(0); const { refresh } = useAuth();
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true); setError('');
      getOverview(range, controller.signal).then(result => { if (!controller.signal.aborted) setData(result); })
        .catch(async failure => {
          if (controller.signal.aborted) return;
          if (failure instanceof AuthApiError && failure.status === 401) await refresh();
          if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Không tải được tổng quan.');
        }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [range, revision, refresh]);
  const reload = useCallback(() => setRevision(value => value + 1), []);
  return { data: data?.range === range ? data : null, error, loading, reload };
}
