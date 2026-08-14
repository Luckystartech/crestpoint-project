'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { listCandidates, deleteCandidate } from '@/repository/candidates';
import type { Candidate } from '@/types';
import Avatar from '@/components/ui/Avatar';
import StatusBadge from '@/components/ui/StatusBadge';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import AddCandidateForm from '@/components/candidates/AddCandidateForm';
import { Search, Plus, ChevronRight, Mail, Phone, X, Trash2, AlertTriangle } from 'lucide-react';

export default function CandidatesPage() {
  const { user, canEdit, canDelete } = useAuth();
  const searchParams = useSearchParams();

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Admin delete confirmation modal state
  const [candidateToDelete, setCandidateToDelete] = useState<Candidate | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Auto-open modal if URL has ?add=true
  useEffect(() => {
    if (searchParams.get('add') === 'true' && canEdit) {
      setIsModalOpen(true);
    }
  }, [searchParams, canEdit]);

  const loadCandidates = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await listCandidates();
      setCandidates(data);
    } catch (err) {
      console.error('Failed to load candidates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCandidates();
  }, [user]);

  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.role_applied_for.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' || c.compliance_status === statusFilter;

      const matchesRole =
        roleFilter === 'all' || c.role_applied_for === roleFilter;

      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [candidates, searchQuery, statusFilter, roleFilter]);

  const handleCreated = (newCand: Candidate) => {
    setCandidates((prev) => [newCand, ...prev]);
    setIsModalOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!candidateToDelete) return;
    try {
      setIsDeleting(true);
      await deleteCandidate(candidateToDelete.id);
      setCandidates((prev) => prev.filter((c) => c.id !== candidateToDelete.id));
      setCandidateToDelete(null);
    } catch (err) {
      console.error('Failed to delete candidate:', err);
      alert(err instanceof Error ? err.message : 'Failed to delete candidate');
    } finally {
      setIsDeleting(false);
    }
  };

  const clearFilters = () => {
    setStatusFilter('all');
    setRoleFilter('all');
    setSearchQuery('');
  };

  const hasActiveFilters = statusFilter !== 'all' || roleFilter !== 'all' || searchQuery !== '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
            Candidates
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
            Manage candidates, verify documents, and track compliance status
          </p>
        </div>

        {canEdit && (
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsModalOpen(true)}
            className="self-start sm:self-auto"
          >
            <Plus size={16} />
            <span>Add Candidate</span>
          </Button>
        )}
      </div>

      {/* Filter and Search Bar (Mobile-responsive stacking) */}
      <div className="bg-white p-4 rounded-xl border border-card-border shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Search candidate name, email, or role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-page-bg border border-card-border rounded-lg focus:outline-none focus:ring-2 focus:ring-sidebar-active-text/20 focus:border-sidebar-active-text"
            />
          </div>

          {/* Filters (Stack on mobile, row on tablet/desktop) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            {/* Status Filter Dropdown */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-40 px-3 py-2 text-xs sm:text-sm bg-page-bg border border-card-border rounded-lg text-text-secondary focus:outline-none focus:border-sidebar-active-text"
            >
              <option value="all">All Statuses</option>
              <option value="compliant">Compliant</option>
              <option value="action_required">Action Required</option>
              <option value="expired">Expired</option>
            </select>

            {/* Role Filter Dropdown */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full sm:w-44 px-3 py-2 text-xs sm:text-sm bg-page-bg border border-card-border rounded-lg text-text-secondary focus:outline-none focus:border-sidebar-active-text"
            >
              <option value="all">All Roles</option>
              <option value="Senior Nurse">Senior Nurse</option>
              <option value="Registered Nurse">Registered Nurse</option>
              <option value="Care Assistant">Care Assistant</option>
              <option value="Support Worker">Support Worker</option>
              <option value="Phlebotomist">Phlebotomist</option>
              <option value="Healthcare Assistant">Healthcare Assistant</option>
            </select>
          </div>
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-card-border text-xs text-text-secondary">
            <span className="font-semibold">Active Filters:</span>
            {statusFilter !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 text-orange-800 border border-orange-200">
                Status: {statusFilter.replace(/_/g, ' ')}
                <button onClick={() => setStatusFilter('all')} className="hover:text-orange-950">
                  <X size={12} />
                </button>
              </span>
            )}
            {roleFilter !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 text-orange-800 border border-orange-200">
                Role: {roleFilter}
                <button onClick={() => setRoleFilter('all')} className="hover:text-orange-950">
                  <X size={12} />
                </button>
              </span>
            )}
            {searchQuery && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 text-orange-800 border border-orange-200 truncate max-w-[200px]">
                &ldquo;{searchQuery}&rdquo;
                <button onClick={() => setSearchQuery('')} className="hover:text-orange-950">
                  <X size={12} />
                </button>
              </span>
            )}
            <button
              onClick={clearFilters}
              className="text-xs text-sidebar-active-text font-semibold hover:underline ml-1"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      {/* Candidates Table (Responsive horizontal scroll container) */}
      <div className="bg-white rounded-xl border border-card-border shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-14 bg-gray-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filteredCandidates.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-semibold text-text-primary">No candidates found</p>
            <p className="text-xs text-text-muted mt-1">
              {hasActiveFilters
                ? 'Try adjusting your filters or search query.'
                : 'Get started by adding your first candidate.'}
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="mt-3 text-xs text-sidebar-active-text font-semibold hover:underline"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[700px]">
              <thead className="bg-page-bg text-xs uppercase font-semibold text-text-secondary border-b border-card-border">
                <tr>
                  <th className="px-6 py-3.5">Candidate</th>
                  <th className="px-6 py-3.5">Contact Info</th>
                  <th className="px-6 py-3.5">Role Applied For</th>
                  <th className="px-6 py-3.5">Compliance Status</th>
                  <th className="px-6 py-3.5 text-center">Documents</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border">
                {filteredCandidates.map((candidate) => (
                  <tr
                    key={candidate.id}
                    className="hover:bg-gray-50/75 transition-colors group"
                  >
                    {/* Candidate Name + ID + Avatar */}
                    <td className="px-6 py-4">
                      <Link href={`/candidates/${candidate.id}`} className="flex items-center gap-3">
                        <Avatar name={candidate.name} size="md" />
                        <div>
                          <p className="font-semibold text-text-primary group-hover:text-sidebar-active-text transition-colors">
                            {candidate.name}
                          </p>
                          <p className="text-[11px] text-text-muted">ID: {candidate.id}</p>
                        </div>
                      </Link>
                    </td>

                    {/* Contact Info */}
                    <td className="px-6 py-4 text-xs text-text-secondary">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <Mail size={13} className="text-text-muted shrink-0" />
                          <span className="truncate max-w-[180px]">{candidate.email}</span>
                        </div>
                        {candidate.phone && (
                          <div className="flex items-center gap-1.5 text-text-muted">
                            <Phone size={13} className="shrink-0" />
                            <span>{candidate.phone}</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Role Applied For */}
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800">
                        {candidate.role_applied_for}
                      </span>
                    </td>

                    {/* Compliance Status */}
                    <td className="px-6 py-4">
                      <StatusBadge status={candidate.compliance_status ?? 'action_required'} />
                    </td>

                    {/* Documents Count */}
                    <td className="px-6 py-4 text-center">
                      <span className="text-xs font-medium text-text-secondary">
                        {candidate.valid_documents_count ?? 0}/{candidate.documents_count ?? 0} valid
                      </span>
                    </td>

                    {/* Actions (View Profile + Admin Delete) */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/candidates/${candidate.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-text-primary hover:text-sidebar-active-text px-3 py-1.5 rounded-lg border border-card-border hover:border-sidebar-active-text/50 bg-white shadow-2xs transition-colors"
                        >
                          View Profile
                          <ChevronRight size={14} />
                        </Link>

                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setCandidateToDelete(candidate)}
                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors"
                            title="Delete Candidate (Admin)"
                            aria-label={`Delete candidate ${candidate.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer / Pagination summary */}
        {!loading && filteredCandidates.length > 0 && (
          <div className="px-6 py-3.5 border-t border-card-border bg-page-bg text-xs text-text-secondary flex items-center justify-between">
            <span>
              Showing <span className="font-semibold">{filteredCandidates.length}</span> candidates in {user?.tenant_name}
            </span>
          </div>
        )}
      </div>

      {/* Add Candidate Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Candidate"
      >
        <AddCandidateForm
          onSuccess={handleCreated}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>

      {/* Admin Delete Candidate Confirmation Modal */}
      <Modal
        isOpen={!!candidateToDelete}
        onClose={() => setCandidateToDelete(null)}
        title="Delete Candidate"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
              <AlertTriangle size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-text-primary">
                Are you sure you want to delete this candidate?
              </p>
              <p className="text-xs text-text-secondary mt-1">
                Candidate: <strong className="text-text-primary">{candidateToDelete?.name}</strong> ({candidateToDelete?.email})
              </p>
            </div>
          </div>

          <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-700">
            ⚠️ <strong>Admin Action:</strong> This will permanently delete the candidate record and all associated compliance documents from the database. This action cannot be undone.
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-card-border">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCandidateToDelete(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={isDeleting}
              onClick={handleConfirmDelete}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
