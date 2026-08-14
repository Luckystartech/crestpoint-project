import React from 'react';
import type { ComplianceDocument } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import { FileText, Calendar, Eye, Download } from 'lucide-react';

interface DocumentsTableProps {
  documents: ComplianceDocument[];
  loading?: boolean;
}

export default function DocumentsTable({ documents, loading = false }: DocumentsTableProps) {
  if (loading) {
    return (
      <div className="p-6 space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="p-8 text-center text-text-muted text-sm">
        <FileText className="mx-auto h-8 w-8 text-gray-400 mb-2" />
        <p className="font-semibold text-text-primary">No documents uploaded yet</p>
        <p className="text-xs text-text-muted mt-1">Upload compliance documents to calculate status.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-page-bg text-xs uppercase font-semibold text-text-secondary border-b border-card-border">
          <tr>
            <th className="px-6 py-3.5">Document Type & Reference</th>
            <th className="px-6 py-3.5">Issue Date</th>
            <th className="px-6 py-3.5">Expiry Date</th>
            <th className="px-6 py-3.5">Status</th>
            <th className="px-6 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-card-border">
          {documents.map((doc) => {
            const isExpiring = doc.status === 'expiring';
            const isExpired = doc.status === 'expired';

            return (
              <tr
                key={doc.id}
                className={`transition-colors ${
                  isExpiring
                    ? 'bg-amber-50/40 hover:bg-amber-50/80'
                    : isExpired
                    ? 'bg-rose-50/40 hover:bg-rose-50/80'
                    : 'hover:bg-gray-50/75'
                }`}
              >
                {/* Doc type + Ref */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isExpiring
                          ? 'bg-amber-100 text-amber-700'
                          : isExpired
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      <FileText size={16} />
                    </div>
                    <div>
                      <p className="font-semibold text-text-primary text-xs sm:text-sm">
                        {doc.doc_type.replace(/_/g, ' ')}
                      </p>
                      <p className="text-[11px] text-text-muted font-mono">
                        {doc.reference || 'No reference recorded'}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Issue Date */}
                <td className="px-6 py-4 text-xs text-text-secondary">
                  {doc.issue_date ? (
                    <div className="flex items-center gap-1.5">
                      <Calendar size={13} className="text-text-muted" />
                      <span>{doc.issue_date}</span>
                    </div>
                  ) : (
                    <span className="text-text-muted">—</span>
                  )}
                </td>

                {/* Expiry Date */}
                <td className="px-6 py-4 text-xs font-medium">
                  {doc.expiry_date ? (
                    <div className="flex items-center gap-1.5">
                      <Calendar
                        size={13}
                        className={
                          isExpiring ? 'text-amber-600' : isExpired ? 'text-rose-600' : 'text-text-muted'
                        }
                      />
                      <span
                        className={
                          isExpiring
                            ? 'text-amber-700 font-semibold'
                            : isExpired
                            ? 'text-rose-700 font-semibold'
                            : 'text-text-secondary'
                        }
                      >
                        {doc.expiry_date}
                      </span>
                    </div>
                  ) : (
                    <span className="text-text-muted">No expiry</span>
                  )}
                </td>

                {/* Status Badge */}
                <td className="px-6 py-4">
                  <StatusBadge status={doc.status} />
                </td>

                {/* Actions */}
                <td className="px-6 py-4 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      className="p-1.5 text-text-muted hover:text-text-primary rounded-lg hover:bg-gray-100 transition-colors"
                      title="View document"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      className="p-1.5 text-text-muted hover:text-text-primary rounded-lg hover:bg-gray-100 transition-colors"
                      title="Download file"
                    >
                      <Download size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
