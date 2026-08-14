/**
 * Candidates repository — CRUD operations with the live FastAPI backend.
 */

import { apiClient } from './api-client';
import type { Candidate, CreateCandidateRequest } from '@/types';

export async function listCandidates(): Promise<Candidate[]> {
  return apiClient<Candidate[]>('/candidates');
}

export async function getCandidate(id: string): Promise<Candidate> {
  return apiClient<Candidate>(`/candidates/${id}`);
}

export async function createCandidate(data: CreateCandidateRequest): Promise<Candidate> {
  return apiClient<Candidate>('/candidates', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function deleteCandidate(id: string): Promise<void> {
  return apiClient<void>(`/candidates/${id}`, {
    method: 'DELETE',
  });
}
