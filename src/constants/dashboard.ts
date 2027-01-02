export type Section = 'overview' | 'trips' | 'drivers' | 'driver-registration' | 'customers' | 'finance' | 'promotions' | 'support' | 'complaints' | 'consultation' | 'reports' | 'settings' | 'platform-fee' | 'fare-rates' | 'withdrawals' | 'system-wallet';
export const navigationGroups:{id:string;title:string;sections:Section[]}[]=[
  {id:'operations',title:'Điều hành',sections:['overview','trips']},
  {id:'drivers',title:'Tài xế',sections:['drivers','driver-registration']},
  {id:'customers',title:'Khách hàng',sections:['customers']},
  {id:'customer-care',title:'Chăm sóc khách hàng',sections:['support','complaints','consultation']},
  {id:'finance',title:'Tài chính',sections:['finance','system-wallet','withdrawals']},
  {id:'business',title:'Kinh doanh',sections:['promotions','reports']},
  {id:'system',title:'Hệ thống',sections:['settings','fare-rates','platform-fee']},
];
export type Range = 'today' | 'week' | 'month';
export type TripStatus = 'completed' | 'ongoing' | 'picking-up' | 'searching' | 'arrived' | 'cancelled' | 'unmatched' | 'pending-dispatch' | 'unknown';
export type Trip = { id: string; recordId?:string; service: 'YMo Bike' | 'YMo Car'; driver: string; customer: string; fare: number | null; status: TripStatus; time: string; from: string; to: string };
export const navigation: { id: Section; title: string; icon: 'home' | 'bag' | 'driver' | 'users' | 'finance' | 'ticket' | 'support' | 'complaints' | 'consultation' | 'chart' | 'settings'; expandable?: boolean }[] = [
  { id: 'overview', title: 'Tổng quan', icon: 'home' }, { id: 'trips', title: 'Chuyến xe', icon: 'bag' },
  { id: 'drivers', title: 'Quản lý tài xế', icon: 'driver' },
  { id: 'driver-registration', title: 'Tạo mới tài xế', icon: 'users' }, { id: 'customers', title: 'Khách hàng', icon: 'users' },
  { id: 'finance', title: 'Tài chính', icon: 'finance', expandable: true }, { id: 'promotions', title: 'Khuyến mãi', icon: 'ticket' },
  { id: 'withdrawals', title: 'Yêu cầu rút tiền', icon: 'finance' },
  { id: 'system-wallet', title: 'Ví admin', icon: 'finance' },
  { id: 'support', title: 'Hỗ trợ', icon: 'support' },
  { id: 'complaints', title: 'Khiếu nại', icon: 'complaints' },
  { id: 'consultation', title: 'Tư vấn', icon: 'consultation' },
  { id: 'reports', title: 'Báo cáo & Thống kê', icon: 'chart' },
  { id: 'settings', title: 'Cấu hình', icon: 'settings', expandable: true },
  { id: 'platform-fee', title: 'Phí nền tảng', icon: 'finance' },
  { id: 'fare-rates', title: 'Bảng giá cước', icon: 'bag' },
];
export const rangeLabels: Record<Range, string> = { today: 'Hôm nay', week: '7 ngày qua', month: '30 ngày qua' };
export const statusLabels: Record<TripStatus, string> = { completed: 'Hoàn thành', ongoing: 'Đang di chuyển', 'picking-up': 'Đang đón khách', searching: 'Đang tìm tài xế', arrived: 'Đã đến điểm đón', cancelled: 'Đã hủy', unmatched: 'Không có tài xế', 'pending-dispatch': 'Chờ điều phối', unknown: 'Chưa xác định' };
