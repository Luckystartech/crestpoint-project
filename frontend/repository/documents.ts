/**
 * Documents repository — compliance document operations with the live FastAPI backend.
 */

import { apiClient } from './api-client';
import type { ComplianceDocument, CreateDocumentRequest, ExpiringDocument, DocumentStatus } from '@/types';

export async function listDocuments(candidateId: string): Promise<ComplianceDocument[]> {
  return apiClient<ComplianceDocument[]>(`/candidates/${candidateId}/documents`);
}

export async function addDocument(
  candidateId: string,
  data: CreateDocumentRequest
): Promise<ComplianceDocument> {
  return apiClient<ComplianceDocument>(`/candidates/${candidateId}/documents`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateDocumentStatus(
  documentId: string,
  status: DocumentStatus
): Promise<ComplianceDocument> {
  return apiClient<ComplianceDocument>(`/documents/${documentId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function getExpiringDocuments(): Promise<ExpiringDocument[]> {
  return apiClient<ExpiringDocument[]>('/documents/expiring');
}
