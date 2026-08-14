'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { getExpiringDocuments } from '@/repository/documents';
import type { ExpiringDocument } from '@/types';
import Avatar from '@/components/ui/Avatar';
import StatusBadge from '@/components/ui/StatusBadge';
import {
  AlertTriangle,
  Clock,
  RefreshCw,
  Filter,
  Download,
  Search,
  ArrowUpRight,
  FileText,
  Calendar,
  ShieldCheck,
  X,
} from 'lucide-react';

export default function ExpiringSoonPage() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<ExpiringDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'all' | 'critical' | 'warning' | 'pending'>('all');

  useEffect(() => {
    if (!user) return;

    let isMounted = true;
    async function loadExpiring() {
      try {
        setLoading(true);
        const data = await getExpiringDocuments();
        if (isMounted) {
          setDocuments(data);
        }
      } catch (err) {
        console.error('Failed to load expiring documents:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadExpiring();
    return () => {
      isMounted = false;
    };
  }, [user]);

  // Severity buckets:
  // Critical: <= 7 days
  // Warning: 8 to 14 days
  // Pending Renewal / upcoming: 15 to 30 days
  const criticalCount = useMemo(
    () => documents.filter((d) => d.days_remaining <= 7).length,
    [documents]
  );
  const warningCount = useMemo(
    () => documents.filter((d) => d.days_remaining > 7 && d.days_remaining <= 14).length,
    [documents]
  );
  const pendingRenewalCount = useMemo(
    () => documents.filter((d) => d.days_remaining > 14).length,
    [documents]
  );

  const filteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      const matchesSearch =
        doc.candidate_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.candidate_role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.doc_type.toLowerCase().includes(searchQuery.toLowerCase());

      let matchesSeverity = true;
      if (severityFilter === 'critical') {
        matchesSeverity = doc.days_remaining <= 7;
      } else if (severityFilter === 'warning') {
        matchesSeverity = doc.days_remaining > 7 && doc.days_remaining <= 14;
      } else if (severityFilter === 'pending') {
        matchesSeverity = doc.days_remaining > 14;
      }

      return matchesSearch && matchesSeverity;
    });
  }, [documents, searchQuery, severityFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">
            Expiring Soon
          </h1>
          <p className="text-sm text-text-secondary mt-0.5">
            Monitor and renew compliance credentials expiring within 30 days for <span className="font-semibold text-text-primary">{user?.tenant_name}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-card-border rounded-lg text-text-secondary hover:bg-gray-50 shadow-xs transition-colors">
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 3 Severity Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Critical (<7d) */}
        <div
          onClick={() => setSeverityFilter(severityFilter === 'critical' ? 'all' : 'critical')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer ${
            severityFilter === 'critical'
              ? 'ring-2 ring-rose-500 shadow-md'
              : 'hover:shadow-xs'
          } bg-rose-50/80 border-rose-200`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-800">
              Critical Urgency
            </span>
            <div className="w-8 h-8 rounded-lg bg-rose-100 flex items-center justify-center text-rose-600">
              <AlertTriangle size={17} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-rose-700">{criticalCount}</div>
            <p className="text-xs text-rose-800 font-medium mt-1">
              Expiring in &lt; 7 days (Immediate action required)
            </p>
          </div>
        </div>

        {/* Warning (7-14d) */}
        <div
          onClick={() => setSeverityFilter(severityFilter === 'warning' ? 'all' : 'warning')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer ${
            severityFilter === 'warning'
              ? 'ring-2 ring-amber-500 shadow-md'
              : 'hover:shadow-xs'
          } bg-amber-50/80 border-amber-200`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Upcoming Expiry
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600">
              <Clock size={17} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-amber-700">{warningCount}</div>
            <p className="text-xs text-amber-800 font-medium mt-1">
              Expiring in 7–14 days (Renewal pending)
            </p>
          </div>
        </div>

        {/* Pending Renewal (15-30d) */}
        <div
          onClick={() => setSeverityFilter(severityFilter === 'pending' ? 'all' : 'pending')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer ${
            severityFilter === 'pending'
              ? 'ring-2 ring-gray-700 shadow-md'
              : 'hover:shadow-xs'
          } bg-white border-card-border`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              30-Day Window
            </span>
            <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-700">
              <RefreshCw size={17} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-text-primary">{pendingRenewalCount}</div>
            <p className="text-xs text-text-muted font-medium mt-1">
              Expiring in 15–30 days (On schedule)
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-card-border shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search candidate name, role, or document type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-page-bg border border-card-border rounded-lg focus:outline-none focus:ring-2 focus:ring-sidebar-active-text/20 focus:border-sidebar-active-text"
          />
        </div>

        {severityFilter !== 'all' && (
          <button
            onClick={() => setSeverityFilter('all')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sidebar-active-text hover:bg-orange-50 rounded-lg transition-colors border border-orange-200 shrink-0"
          >
            Filter: {severityFilter}
            <X size={13} />
          </button>
        )}
      </div>

      {/* Compliance Tracker Table */}
      <div className="bg-white rounded-2xl border border-card-border shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-14 bg-gray-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="p-12 text-center">
            <ShieldCheck className="mx-auto h-10 w-10 text-emerald-500 mb-2" />
            <p className="text-sm font-semibold text-text-primary">
              No expiring documents in this view
            </p>
            <p className="text-xs text-text-muted mt-1">
              All compliance credentials for your candidates are currently up to date.
            </p>
            {severityFilter !== 'all' && (
              <button
                onClick={() => setSeverityFilter('all')}
                className="mt-3 text-xs font-semibold text-sidebar-active-text hover:underline"
              >
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[650px]">
              <thead className="bg-page-bg text-xs uppercase font-semibold text-text-secondary border-b border-card-border">
                <tr>
                  <th className="px-6 py-3.5">Candidate Name</th>
                  <th className="px-6 py-3.5">Document Type</th>
                  <th className="px-6 py-3.5">Expiry Date</th>
                  <th className="px-6 py-3.5">Days Remaining</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border">
                {filteredDocs.map((doc) => {
                  const isUrgent = doc.days_remaining <= 7;
                  const isWarning = doc.days_remaining > 7 && doc.days_remaining <= 14;

                  return (
                    <tr
                      key={doc.id}
                      className={`transition-colors hover:bg-gray-50/75 ${
                        isUrgent ? 'bg-rose-50/30' : isWarning ? 'bg-amber-50/30' : ''
                      }`}
                    >
                      {/* Candidate */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={doc.candidate_name} size="sm" />
                          <div>
                            <p className="font-semibold text-text-primary text-xs sm:text-sm">
                              {doc.candidate_name}
                            </p>
                            <p className="text-[11px] text-text-muted">{doc.candidate_role}</p>
                          </div>
                        </div>
                      </td>

                      {/* Document Type */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <FileText size={15} className="text-text-muted" />
                          <span className="text-xs font-medium text-text-primary">
                            {doc.doc_type.replace(/_/g, ' ')}
                          </span>
                        </div>
                        {doc.reference && (
                          <p className="text-[10px] text-text-muted font-mono pl-6 mt-0.5">
                            {doc.reference}
                          </p>
                        )}
                      </td>

                      {/* Expiry Date */}
                      <td className="px-6 py-4 text-xs font-medium text-text-secondary">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={13} className="text-text-muted" />
                          <span>{doc.expiry_date}</span>
                        </div>
                      </td>

                      {/* Days Remaining with badge */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            isUrgent
                              ? 'bg-rose-100 text-rose-700'
                              : isWarning
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isUrgent ? 'bg-rose-600 animate-pulse' : isWarning ? 'bg-amber-600' : 'bg-gray-500'
                            }`}
                          />
                          {doc.days_remaining} {doc.days_remaining === 1 ? 'day' : 'days'}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <StatusBadge status={doc.status} />
                      </td>

                      {/* Action button */}
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/candidates/${doc.candidate_id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-text-primary hover:text-sidebar-active-text px-3 py-1.5 rounded-lg border border-card-border hover:border-sidebar-active-text/50 bg-white transition-colors"
                        >
                          Review
                          <ArrowUpRight size={13} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer info */}
        {!loading && (
          <div className="px-6 py-3.5 border-t border-card-border bg-page-bg text-xs text-text-secondary flex items-center justify-between">
            <span>
              Showing <span className="font-semibold">{filteredDocs.length}</span> expiring documents for {user?.tenant_name}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
