export type AdminUser = {
  id: string; email: string; fullName: string; avatarUrl: string | null; employeeCode: string;
  isSuperAdmin: boolean; roleCode: string | null; roleName: string; departmentName: string | null; permissions: string[];
};
export type AdminSession = { user: AdminUser; expiresAt: string };
export class AuthApiError extends Error {
  constructor(message: string, public status = 0, public code = '') { super(message); this.name = 'AuthApiError'; }
}

function apiUrl(path: string) {
  const base = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
  if (!base) throw new AuthApiError('Chưa cấu hình máy chủ API cho ứng dụng quản trị.');
  return `${base}/api/admin/${path}`;
}
export async function adminRequest<T>(path: string, method = 'GET', body?: unknown, signal?: AbortSignal,responseType:'json'|'blob'='json'): Promise<T> {
  const controller = new AbortController(); const timeout = setTimeout(() => controller.abort(), 30000);
  const abort = () => controller.abort(); signal?.addEventListener('abort', abort);
  if (signal?.aborted) controller.abort();
  const multipart=typeof FormData!=='undefined'&&body instanceof FormData;
  try {
    const response = await fetch(apiUrl(path), {
      method, credentials: 'include', cache: 'no-store', signal: controller.signal,
      headers: { Accept: responseType==='blob'?'*/*':'application/json', ...(!multipart?{'Content-Type':'application/json'}:{}), 'X-YMo-Admin-Client': 'web' },
      ...(body === undefined ? {} : { body: multipart?body as FormData:JSON.stringify(body) }),
    });
    if (!response.ok) {
      const problem = await response.json().catch(() => null) as { detail?: string; code?: string } | null;
      const message = problem?.detail || (response.status === 401 ? 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.' : response.status === 403 ? 'Tài khoản chưa được cấp quyền truy cập chức năng này.' : response.status === 404 ? 'Máy chủ chưa có API này. Vui lòng cập nhật backend.' : 'Không thể xử lý yêu cầu. Vui lòng thử lại.');
      throw new AuthApiError(message, response.status, problem?.code);
    }
    return response.status === 204 ? undefined as T : responseType==='blob'?await response.blob() as T:await response.json() as T;
  } catch (error) {
    if (signal?.aborted) throw error;
    if (error instanceof AuthApiError) throw error;
    throw new AuthApiError(error instanceof Error && error.name === 'AbortError' ? 'Máy chủ phản hồi chậm. Vui lòng thử lại.' : 'Không kết nối được máy chủ. Vui lòng kiểm tra mạng và cấu hình API.');
  } finally { clearTimeout(timeout); signal?.removeEventListener('abort', abort); }
}

export async function currentSession() {
  try { return await adminRequest<AdminSession>('auth/me'); }
  catch (error) { if (error instanceof AuthApiError && error.status === 401) return null; throw error; }
}
export async function loginAdmin(email: string, password: string, rememberMe: boolean) {
  await adminRequest<AdminSession>('auth/login', 'POST', { email: email.trim(), password, rememberMe });
  const session = await currentSession();
  if (!session) throw new AuthApiError('Trình duyệt chưa lưu được phiên đăng nhập. Vui lòng cho phép cookie của máy chủ API rồi thử lại.');
  return session;
}
export async function logoutAdmin() {
  try { await adminRequest<void>('auth/logout', 'POST', {}); }
  catch (error) { if (!(error instanceof AuthApiError && error.status === 401)) throw error; }
}
