export type Section = 'overview' | 'trips' | 'drivers' | 'driver-registration' | 'customers' | 'finance' | 'promotions' | 'support' | 'reports' | 'settings';
export type Range = 'today' | 'week' | 'month';
export type TripStatus = 'completed' | 'ongoing' | 'picking-up' | 'searching' | 'arrived' | 'cancelled' | 'unmatched' | 'pending-dispatch' | 'unknown';
export type Trip = { id: string; service: 'YMo Bike' | 'YMo Car'; driver: string; customer: string; fare: number | null; status: TripStatus; time: string; from: string; to: string };
export const navigation: { id: Section; title: string; icon: 'home' | 'bag' | 'driver' | 'users' | 'finance' | 'ticket' | 'support' | 'chart' | 'settings'; expandable?: boolean }[] = [
  { id: 'overview', title: 'Tổng quan', icon: 'home' }, { id: 'trips', title: 'Chuyến xe', icon: 'bag', expandable: true },
  { id: 'drivers', title: 'Quản lý tài xế', icon: 'driver' },
  { id: 'driver-registration', title: 'Tạo mới tài xế', icon: 'users' }, { id: 'customers', title: 'Khách hàng', icon: 'users' },
  { id: 'finance', title: 'Tài chính', icon: 'finance', expandable: true }, { id: 'promotions', title: 'Khuyến mãi', icon: 'ticket' },
  { id: 'support', title: 'Hỗ trợ & Khiếu nại', icon: 'support' }, { id: 'reports', title: 'Báo cáo & Thống kê', icon: 'chart' },
  { id: 'settings', title: 'Cấu hình', icon: 'settings', expandable: true },
];
export const rangeLabels: Record<Range, string> = { today: 'Hôm nay', week: '7 ngày qua', month: '30 ngày qua' };
export const statusLabels: Record<TripStatus, string> = { completed: 'Hoàn thành', ongoing: 'Đang di chuyển', 'picking-up': 'Đang đón khách', searching: 'Đang tìm tài xế', arrived: 'Đã đến điểm đón', cancelled: 'Đã hủy', unmatched: 'Không có tài xế', 'pending-dispatch': 'Chờ điều phối', unknown: 'Chưa xác định' };
