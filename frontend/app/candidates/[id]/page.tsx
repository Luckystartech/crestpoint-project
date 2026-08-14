'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getCandidate, deleteCandidate } from '@/repository/candidates';
import { listDocuments } from '@/repository/documents';
import type { Candidate, ComplianceDocument } from '@/types';
import Avatar from '@/components/ui/Avatar';
import StatusBadge from '@/components/ui/StatusBadge';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import ExpiryWarningBanner from '@/components/documents/ExpiryWarningBanner';
import DocumentsTable from '@/components/documents/DocumentsTable';
import AddDocumentForm from '@/components/documents/AddDocumentForm';
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  Plus,
  Edit,
  FileCheck,
  ShieldAlert,
  Share2,
  Trash2,
  AlertTriangle,
} from 'lucide-react';

export default function CandidateProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const candidateId = resolvedParams.id;

  const { user, canEdit, canDelete } = useAuth();
  const router = useRouter();

  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [documents, setDocuments] = useState<ComplianceDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDocOpen, setIsAddDocOpen] = useState(false);

  // Admin delete candidate modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadCandidateProfile = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const [candData, docsData] = await Promise.all([
        getCandidate(candidateId),
        listDocuments(candidateId),
      ]);
      setCandidate(candData);
      setDocuments(docsData);
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCandidateProfile();
  }, [candidateId, user]);

  const handleDocAdded = async (newDoc: ComplianceDocument) => {
    setDocuments((prev) => [newDoc, ...prev]);
    setIsAddDocOpen(false);

    // Refresh candidate profile to get updated computed status
    try {
      const updatedCand = await getCandidate(candidateId);
      if (updatedCand) setCandidate(updatedCand);
    } catch (err) {
      console.error('Failed to refresh candidate:', err);
    }
  };

  const handleDeleteCandidate = async () => {
    try {
      setIsDeleting(true);
      await deleteCandidate(candidateId);
      router.push('/candidates');
    } catch (err) {
      console.error('Failed to delete candidate:', err);
      alert(err instanceof Error ? err.message : 'Failed to delete candidate');
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
        <div className="h-48 bg-white rounded-xl border border-card-border p-6 animate-pulse" />
        <div className="h-64 bg-white rounded-xl border border-card-border p-6 animate-pulse" />
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="bg-white p-8 sm:p-12 rounded-xl border border-card-border text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-rose-500 mb-3" />
        <h2 className="text-base sm:text-lg font-bold text-text-primary">Candidate Not Found</h2>
        <p className="text-xs text-text-muted mt-1">
          This candidate may not exist or belongs to another tenant.
        </p>
        <Link
          href="/candidates"
          className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-sidebar-active-text hover:underline"
        >
          <ArrowLeft size={14} />
          Back to Candidates List
        </Link>
      </div>
    );
  }

  // Count expiring and expired documents
  const expiringCount = documents.filter((d) => d.status === 'expiring').length;
  const expiredCount = documents.filter((d) => d.status === 'expired').length;

  return (
    <div className="space-y-6">
      {/* Breadcrumb / Back Link */}
      <div>
        <Link
          href="/candidates"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-text-primary transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Candidates</span>
        </Link>
      </div>

      {/* Profile Header Card (Mobile-responsive flex layout) */}
      <div className="bg-white rounded-2xl border border-card-border shadow-xs p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          {/* Candidate Info Left */}
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <Avatar name={candidate.name} size="lg" className="shrink-0" />
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold text-text-primary truncate">
                  {candidate.name}
                </h1>
                <StatusBadge status={candidate.compliance_status ?? 'action_required'} />
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
                <span className="font-medium text-text-primary bg-gray-100 px-2 py-0.5 rounded">
                  {candidate.role_applied_for}
                </span>
                <span className="text-text-muted font-mono truncate max-w-[200px]">ID: {candidate.id}</span>
                <span className="flex items-center gap-1">
                  <Calendar size={13} className="text-text-muted" />
                  Added {candidate.created_at.split('T')[0]}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-text-secondary">
                <div className="flex items-center gap-1">
                  <Mail size={13} className="text-text-muted shrink-0" />
                  <span className="truncate max-w-[220px]">{candidate.email}</span>
                </div>
                {candidate.phone && (
                  <div className="flex items-center gap-1">
                    <Phone size={13} className="text-text-muted shrink-0" />
                    <span>{candidate.phone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons Right (Role-Gated & Mobile-Wrapped) */}
          <div className="flex flex-wrap items-center gap-2 self-start">
            <Button variant="outline" size="sm">
              <Share2 size={14} />
              <span>Share</span>
            </Button>

            {canEdit && (
              <>
                <Button variant="outline" size="sm">
                  <Edit size={14} />
                  <span>Edit Profile</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsAddDocOpen(true)}
                >
                  <Plus size={14} />
                  <span>Add Document</span>
                </Button>
              </>
            )}

            {canDelete && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsDeleteModalOpen(true)}
                className="text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300"
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Expiry Warning Banner if candidate has expiring/expired documents */}
      <ExpiryWarningBanner
        expiringCount={expiringCount}
        expiredCount={expiredCount}
      />

      {/* Compliance Documents Section */}
      <div className="bg-white rounded-2xl border border-card-border shadow-xs overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-card-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <h2 className="text-base font-bold text-text-primary">
                Compliance & Verification Documents
              </h2>
            </div>
            <p className="text-xs text-text-secondary mt-0.5">
              Mandatory certifications and verification files for this role
            </p>
          </div>

          {canEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAddDocOpen(true)}
              className="self-start sm:self-auto"
            >
              <Plus size={14} />
              <span>Upload Document</span>
            </Button>
          )}
        </div>

        {/* Documents Table (with responsive scroll) */}
        <DocumentsTable documents={documents} />
      </div>

      {/* Add Document Modal */}
      <Modal
        isOpen={isAddDocOpen}
        onClose={() => setIsAddDocOpen(false)}
        title={`Add Document for ${candidate.name}`}
      >
        <AddDocumentForm
          candidateId={candidate.id}
          onSuccess={handleDocAdded}
          onCancel={() => setIsAddDocOpen(false)}
        />
      </Modal>

      {/* Admin Delete Candidate Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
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
                Candidate: <strong className="text-text-primary">{candidate.name}</strong> ({candidate.email})
              </p>
            </div>
          </div>

          <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-700">
            ⚠️ <strong>Admin Action:</strong> This will permanently delete the candidate profile and all {documents.length} associated compliance document(s) from the database.
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-card-border">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDeleteModalOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={isDeleting}
              onClick={handleDeleteCandidate}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              Delete Candidate
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
