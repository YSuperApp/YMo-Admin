import type { Range } from '../constants/dashboard';
import { adminRequest } from './admin-auth';

export type OverviewMetric = { value: number; previousValue: number | null; changePercent: number | null };
export type OverviewPoint = { label: string; trips: number; revenue: number };
export type OverviewService = { code: 'bike' | 'car'; trips: number; percent: number };
export type OverviewActivity = { id: string; kind: 'trip' | 'withdrawal' | 'support'; title: string; createdAt: string };
export type Overview = {
  range: Range; fromDate: string; toDate: string; timeZone: string; generatedAt: string;
  metrics: { trips: OverviewMetric; activeDrivers: OverviewMetric; activeCustomers: OverviewMetric; platformRevenue: OverviewMetric };
  chart: OverviewPoint[]; services: OverviewService[];
  queues: { driverVerifications: number; withdrawals: number; supportRequests: number };
  recentTrips: { id: string; code: string; service: 'bike' | 'car'; status: string; driver: string; customer: string; fare: number | null; createdAt: string; pickup: string; destination: string }[];
  activities: OverviewActivity[];
};
export function getOverview(range: Range, signal?: AbortSignal) {
  return adminRequest<Overview>(`overview?range=${range}`, 'GET', undefined, signal);
}
