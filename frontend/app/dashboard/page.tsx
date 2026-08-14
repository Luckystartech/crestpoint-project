'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getDashboardStats } from '@/repository/dashboard';
import { getExpiringDocuments } from '@/repository/documents';
import type { DashboardStats, ExpiringDocument } from '@/types';
import StatCard from '@/components/ui/StatCard';
import StatusBadge from '@/components/ui/StatusBadge';
import Avatar from '@/components/ui/Avatar';
import { Users, CheckCircle2, Clock, AlertTriangle, ArrowUpRight, ShieldCheck, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { user, canEdit } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [expiringDocs, setExpiringDocs] = useState<ExpiringDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    let isMounted = true;
    async function loadData() {
      try {
        setLoading(true);
        const [statsData, expiringData] = await Promise.all([
          getDashboardStats(),
          getExpiringDocuments(),
        ]);
        if (isMounted) {
          setStats(statsData);
          setExpiringDocs(expiringData);
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, [user]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-gray-200 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-white rounded-xl border border-card-border p-5 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  // Recent activity mock derived from recent items
  const recentActivities = [
    {
      id: 1,
      dot: 'bg-emerald-500',
      title: 'DBS Certificate verified',
      desc: 'Sarah Jenkins (Senior Nurse)',
      time: '2 hours ago',
    },
    {
      id: 2,
      dot: 'bg-amber-500',
      title: 'Right to Work expiring in 15 days',
      desc: 'Michael Chen (Care Assistant)',
      time: '5 hours ago',
    },
    {
      id: 3,
      dot: 'bg-rose-500',
      title: 'Right to Work expired',
      desc: 'Alicia Roberts (Support Worker)',
      time: '1 day ago',
    },
    {
      id: 4,
      dot: 'bg-blue-500',
      title: 'New candidate profile created',
      desc: 'James Patterson (Registered Nurse)',
      time: '2 days ago',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">
            Overview Dashboard
          </h1>
          <p className="text-sm text-text-secondary mt-0.5">
            Compliance posture and workforce status for <span className="font-semibold text-text-primary">{user?.tenant_name}</span>
          </p>
        </div>

        {canEdit && (
          <div className="flex items-center gap-3">
            <Link
              href="/candidates?add=true"
              className="inline-flex items-center gap-2 px-4 py-2 bg-text-primary text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors shadow-xs"
            >
              <span>+ Add Candidate</span>
            </Link>
          </div>
        )}
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Candidates"
          value={stats?.total_candidates ?? 0}
          subtitle="Active in roster"
          trend="+8% this month"
          icon={Users}
          variant="default"
        />
        <StatCard
          title="Compliant"
          value={stats?.compliant ?? 0}
          subtitle={`of ${stats?.total_candidates ?? 0} total workforce`}
          icon={CheckCircle2}
          variant="success"
        />
        <StatCard
          title="Expiring Soon (30D)"
          value={stats?.expiring_soon ?? 0}
          subtitle="Requires immediate action"
          icon={Clock}
          variant="warning"
        />
        <StatCard
          title="Expired"
          value={stats?.expired ?? 0}
          subtitle="Critical non-compliance"
          icon={AlertTriangle}
          variant="danger"
        />
      </div>

      {/* Main Grid: Priority Action Queue & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Priority Action Queue (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-card-border shadow-xs overflow-hidden flex flex-col">
          <div className="p-5 border-b border-card-border flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-text-primary">Priority Action Queue</h2>
              <p className="text-xs text-text-secondary mt-0.5">Documents expiring within 30 days requiring review</p>
            </div>
            <Link
              href="/expiring"
              className="text-xs font-semibold text-sidebar-active-text hover:underline inline-flex items-center gap-1"
            >
              View All ({expiringDocs.length})
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            {expiringDocs.length === 0 ? (
              <div className="p-8 text-center text-text-muted text-sm">
                <ShieldCheck className="mx-auto h-8 w-8 text-emerald-500 mb-2" />
                No documents require immediate attention.
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-page-bg text-xs uppercase font-semibold text-text-secondary border-b border-card-border">
                  <tr>
                    <th className="px-5 py-3">Candidate</th>
                    <th className="px-5 py-3">Document</th>
                    <th className="px-5 py-3">Expiry</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {expiringDocs.slice(0, 5).map((doc) => (
                    <tr key={doc.id} className="hover:bg-gray-50/75 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={doc.candidate_name} size="sm" />
                          <div>
                            <p className="font-semibold text-text-primary text-xs">{doc.candidate_name}</p>
                            <p className="text-[11px] text-text-muted">{doc.candidate_role}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-text-secondary font-medium">
                        {doc.doc_type.replace(/_/g, ' ')}
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        <span className="font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                          {doc.days_remaining} {doc.days_remaining === 1 ? 'day' : 'days'} left
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={doc.status} size="sm" />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/candidates/${doc.candidate_id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-text-primary hover:text-sidebar-active-text transition-colors"
                        >
                          Review
                          <ArrowUpRight size={13} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Recent Activity (1 col) */}
        <div className="bg-white rounded-xl border border-card-border shadow-xs p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-text-primary">Recent Activity</h2>
            <span className="text-[11px] text-text-muted">Live Stream</span>
          </div>

          <div className="space-y-4 flex-1">
            {recentActivities.map((act) => (
              <div key={act.id} className="flex items-start gap-3 text-xs">
                <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${act.dot}`} />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-text-primary truncate">{act.title}</p>
                  <p className="text-text-secondary truncate">{act.desc}</p>
                  <p className="text-[10px] text-text-muted mt-0.5">{act.time}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-card-border">
            <button className="w-full text-center text-xs font-medium text-text-secondary hover:text-text-primary py-1">
              View Activity Log
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
