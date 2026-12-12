import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';
import { ROLE_LABELS } from '../../../shared/rbac.js';
import { apiRequest } from '../api';
import { useAuth } from '../AuthContext';

export default function SecurityAuditPage() {
  const { can, isSuperAdmin } = useAuth();
  const canLogs = isSuperAdmin || can('security.view_logs');
  const canSessions = isSuperAdmin || can('security.manage_sessions');

  const [tab, setTab] = useState(canLogs ? 'audit' : 'sessions');
  const [logs, setLogs] = useState([]);
  const [logins, setLogins] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [moduleFilter, setModuleFilter] = useState('');
  const [resultFilter, setResultFilter] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSecurityData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const tasks = [];
      if (canLogs) {
        const params = new URLSearchParams();
        if (moduleFilter) params.set('module', moduleFilter);
        if (resultFilter) params.set('result', resultFilter);
        if (query) params.set('q', query);
        tasks.push(
          apiRequest(`/api/admin/audit?${params.toString()}`).then((d) => setLogs(d.logs || [])),
        );
        tasks.push(
          apiRequest('/api/admin/login-history').then((d) => setLogins(d.history || [])),
        );
      }
      if (canSessions) {
        tasks.push(
          apiRequest('/api/admin/sessions').then((d) => setSessions(d.sessions || [])),
        );
      }
      await Promise.all(tasks);
    } catch (err) {
      setError(err.message || 'Unable to load security telemetry.');
    } finally {
      setLoading(false);
    }
  }, [canLogs, canSessions, moduleFilter, resultFilter, query]);

  useEffect(() => {
    loadSecurityData();
  }, [loadSecurityData]);

  const handleRevokeSession = async (sessionId) => {
    try {
      await apiRequest(`/api/admin/sessions/${sessionId}/revoke`, { method: 'POST', body: {} });
      await loadSecurityData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <header className="border-b border-[#E5E5E5] pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#595959]">
            Security Operations
          </p>
          <h1 className="mt-2 font-editorial text-3xl tracking-tight">Security &amp; Audit Logs</h1>
          <p className="mt-1 text-sm text-[#595959]">
            Tamper-evident audit history, authentication attempts, and active session governance.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSecurityData}
          className="inline-flex min-h-[42px] items-center gap-2 border border-[#D4D4D4] bg-[#FFFFFF] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] hover:border-[#080808]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </header>

      <div className="flex gap-2 border-b border-[#E5E5E5]">
        {canLogs && (
          <>
            <button
              type="button"
              onClick={() => setTab('audit')}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] border-b-2 ${
                tab === 'audit'
                  ? 'border-[#080808] text-[#080808]'
                  : 'border-transparent text-[#595959]'
              }`}
            >
              Audit Trail ({logs.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('logins')}
              className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] border-b-2 ${
                tab === 'logins'
                  ? 'border-[#080808] text-[#080808]'
                  : 'border-transparent text-[#595959]'
              }`}
            >
              Login History ({logins.length})
            </button>
          </>
        )}
        {canSessions && (
          <button
            type="button"
            onClick={() => setTab('sessions')}
            className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] border-b-2 ${
              tab === 'sessions'
                ? 'border-[#080808] text-[#080808]'
                : 'border-transparent text-[#595959]'
            }`}
          >
            Active Sessions ({sessions.length})
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
          {error}
        </div>
      )}

      {tab === 'audit' && canLogs && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 border border-[#E5E5E5] bg-[#FFFFFF] p-4 sm:grid-cols-3">
            <input
              type="search"
              placeholder="Search actor or action..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="border border-[#D4D4D4] px-3 py-2 text-sm"
            />
            <select
              aria-label="Filter by module"
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2 text-sm"
            >
              <option value="">All Modules</option>
              {['auth', 'users', 'sessions', 'roles', 'security', 'blog', 'projects', 'team', 'services', 'media', 'seo', 'settings'].map(
                (m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ),
              )}
            </select>
            <select
              aria-label="Filter by result"
              value={resultFilter}
              onChange={(e) => setResultFilter(e.target.value)}
              className="border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2 text-sm"
            >
              <option value="">All Results</option>
              <option value="success">Success</option>
              <option value="denied">Denied</option>
              <option value="failure">Failure</option>
            </select>
          </div>

          <div className="border border-[#E5E5E5] bg-[#FFFFFF] bb-table-wrap bb-responsive-table">
            <table>
              <thead className="bg-[#FAF9F7] text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-[#595959]">
                <tr>
                  <th className="border-b border-[#E5E5E5] px-4 py-3">Timestamp</th>
                  <th className="border-b border-[#E5E5E5] px-4 py-3">Actor</th>
                  <th className="border-b border-[#E5E5E5] px-4 py-3">Action</th>
                  <th className="border-b border-[#E5E5E5] px-4 py-3">Module</th>
                  <th className="border-b border-[#E5E5E5] px-4 py-3">Result</th>
                  <th className="border-b border-[#E5E5E5] px-4 py-3">Target / Metadata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0] text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#595959]">
                      Loading audit logs...
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#595959]">
                      No audit entries match the current filters.
                    </td>
                  </tr>
                ) : (
                  logs.map((l) => (
                    <tr key={l.id}>
                      <td data-label="Timestamp" className="px-4 py-3 whitespace-nowrap text-[#595959]">
                        {new Date(l.createdAt).toLocaleString()}
                      </td>
                      <td data-label="Actor" className="px-4 py-3 font-medium">
                        {l.actorEmail || 'anonymous'}
                      </td>
                      <td data-label="Action" className="px-4 py-3 font-mono text-[11px]">
                        {l.action}
                      </td>
                      <td data-label="Module" className="px-4 py-3 uppercase tracking-wider">
                        {l.module}
                      </td>
                      <td data-label="Result" className="px-4 py-3">
                        <span
                          className={`inline-block px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                            l.result === 'success'
                              ? 'bg-[#080808] text-[#FFFFFF]'
                              : 'border border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C]'
                          }`}
                        >
                          {l.result}
                        </span>
                      </td>
                      <td data-label="Metadata" className="px-4 py-3 text-[#595959] max-w-xs truncate">
                        {l.targetId ? `target=${l.targetId} ` : ''}
                        {Object.keys(l.metadata || {}).length > 0 ? JSON.stringify(l.metadata) : ''}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'logins' && canLogs && (
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] bb-table-wrap bb-responsive-table">
          <table>
            <thead className="bg-[#FAF9F7] text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-[#595959]">
              <tr>
                <th className="border-b border-[#E5E5E5] px-4 py-3">Timestamp</th>
                <th className="border-b border-[#E5E5E5] px-4 py-3">Email</th>
                <th className="border-b border-[#E5E5E5] px-4 py-3">Result</th>
                <th className="border-b border-[#E5E5E5] px-4 py-3">Reason</th>
                <th className="border-b border-[#E5E5E5] px-4 py-3">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0] text-xs">
              {logins.map((h) => (
                <tr key={h.id}>
                  <td data-label="Timestamp" className="px-4 py-3 text-[#595959]">
                    {new Date(h.createdAt).toLocaleString()}
                  </td>
                  <td data-label="Email" className="px-4 py-3 font-medium">
                    {h.email}
                  </td>
                  <td data-label="Result" className="px-4 py-3 uppercase font-semibold">
                    {h.result}
                  </td>
                  <td data-label="Reason" className="px-4 py-3 text-[#595959]">
                    {h.failureReason || '—'}
                  </td>
                  <td data-label="IP" className="px-4 py-3 text-[#595959]">
                    {h.ipAddress || 'local'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'sessions' && canSessions && (
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] bb-table-wrap bb-responsive-table">
          <table>
            <thead className="bg-[#FAF9F7] text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-[#595959]">
              <tr>
                <th className="border-b border-[#E5E5E5] px-4 py-3">User</th>
                <th className="border-b border-[#E5E5E5] px-4 py-3">Role</th>
                <th className="border-b border-[#E5E5E5] px-4 py-3">IP / Client</th>
                <th className="border-b border-[#E5E5E5] px-4 py-3">Last Active</th>
                <th className="border-b border-[#E5E5E5] px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0] text-xs">
              {sessions.map((s) => (
                <tr key={s.id}>
                  <td data-label="User" className="px-4 py-3">
                    <div className="font-medium text-[#080808]">
                      {s.userName}{' '}
                      {s.isCurrent && (
                        <span className="ml-1 border border-[#080808] px-1.5 py-0.5 text-[9px] uppercase">
                          Current
                        </span>
                      )}
                    </div>
                    <div className="text-[#595959]">{s.userEmail}</div>
                  </td>
                  <td data-label="Role" className="px-4 py-3">
                    {ROLE_LABELS[s.userRole] || s.userRole}
                  </td>
                  <td data-label="Client" className="px-4 py-3 text-[#595959] max-w-xs truncate">
                    {s.ipAddress || 'local'} &middot; {s.userAgent}
                  </td>
                  <td data-label="Last Active" className="px-4 py-3 text-[#595959]">
                    {new Date(s.lastSeenAt).toLocaleString()}
                  </td>
                  <td data-label="Action" className="px-4 py-3 text-right">
                    {s.userRole === 'SUPER_ADMIN' && !isSuperAdmin ? (
                      <span className="inline-flex items-center gap-1 text-[#595959]">
                        <ShieldAlert className="h-3.5 w-3.5" /> Protected
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRevokeSession(s.id)}
                        className="border border-[#B91C1C] px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-[#B91C1C] hover:bg-[#B91C1C] hover:text-[#FFFFFF]"
                      >
                        Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
