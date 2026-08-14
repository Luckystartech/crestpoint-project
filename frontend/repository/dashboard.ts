/**
 * Dashboard repository — aggregate metrics with the live FastAPI backend.
 */

import { apiClient } from './api-client';
import type { DashboardStats } from '@/types';

export async function getDashboardStats(): Promise<DashboardStats> {
  return apiClient<DashboardStats>('/dashboard/stats');
}
