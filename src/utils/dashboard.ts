type SearchableTrip = { id: string; driver: string; customer: string; service: string; status: string };

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}

export function filterTrips<T extends SearchableTrip>(items: T[], query: string, status: string) {
  const search = normalize(query.trim().replace(/^#/, ''));
  return items.filter(item => (status === 'all' || item.status === status) && normalize(`${item.id} ${item.service} ${item.driver} ${item.customer}`).includes(search));
}

export function formatMoney(value: number) { return `${new Intl.NumberFormat('vi-VN').format(value)}đ`; }
export function formatNumber(value: number) { return new Intl.NumberFormat('vi-VN').format(value); }
