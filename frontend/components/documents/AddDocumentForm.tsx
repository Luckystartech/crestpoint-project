'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { addDocument } from '@/repository/documents';
import type { ComplianceDocument, DocumentStatus } from '@/types';
import Button from '@/components/ui/Button';

interface AddDocumentFormProps {
  candidateId: string;
  onSuccess: (document: ComplianceDocument) => void;
  onCancel: () => void;
}

export default function AddDocumentForm({
  candidateId,
  onSuccess,
  onCancel,
}: AddDocumentFormProps) {
  const { user } = useAuth();
  const [docType, setDocType] = useState('RIGHT_TO_WORK');
  const [reference, setReference] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [status, setStatus] = useState<DocumentStatus>('valid');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docType) {
      setError('Please select a document type.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const created = await addDocument(candidateId, {
        doc_type: docType,
        reference: reference || undefined,
        issue_date: issueDate || undefined,
        expiry_date: expiryDate || undefined,
        status,
      });
      onSuccess(created);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to upload document.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 text-xs bg-rose-50 text-rose-700 rounded-lg border border-rose-200">
          {error}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
          Document Type <span className="text-rose-500">*</span>
        </label>
        <select
          value={docType}
          onChange={(e) => setDocType(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-card-border rounded-lg focus:outline-none focus:ring-2 focus:ring-sidebar-active-text/20 focus:border-sidebar-active-text"
        >
          <option value="RIGHT_TO_WORK">Right to Work</option>
          <option value="DBS_CHECK">Enhanced DBS Check</option>
          <option value="NMC_PIN">NMC PIN Registration</option>
          <option value="MANDATORY_TRAINING">Mandatory Training Certificate</option>
          <option value="IMMUNISATION_REPORT">Immunisation & Health Report</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
          Reference / Certificate Number
        </label>
        <input
          type="text"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="e.g. REF-UK-99283 / CERT-11928"
          className="w-full px-3 py-2 text-sm bg-white border border-card-border rounded-lg focus:outline-none focus:ring-2 focus:ring-sidebar-active-text/20 focus:border-sidebar-active-text"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
            Issue Date
          </label>
          <input
            type="date"
            value={issueDate}
            onChange={(e) => setIssueDate(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-card-border rounded-lg focus:outline-none focus:ring-2 focus:ring-sidebar-active-text/20 focus:border-sidebar-active-text"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
            Expiry Date
          </label>
          <input
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-card-border rounded-lg focus:outline-none focus:ring-2 focus:ring-sidebar-active-text/20 focus:border-sidebar-active-text"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
          Verification Status
        </label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as DocumentStatus)}
          className="w-full px-3 py-2 text-sm bg-white border border-card-border rounded-lg focus:outline-none focus:ring-2 focus:ring-sidebar-active-text/20 focus:border-sidebar-active-text"
        >
          <option value="valid">Valid (Verified)</option>
          <option value="pending_review">Pending Review</option>
          <option value="expiring">Expiring Soon</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-card-border">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="sm" isLoading={loading}>
          Save Document
        </Button>
      </div>
    </form>
  );
}
