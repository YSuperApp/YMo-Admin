export type LoginErrors = { identifier?: string; password?: string };

export function validateLogin(identifier: string, password: string): LoginErrors {
  const errors: LoginErrors = {};
  if (!identifier.trim()) errors.identifier = 'Vui lòng nhập email hoặc tên đăng nhập.';
  if (!password.length) errors.password = 'Vui lòng nhập mật khẩu.';
  return errors;
}
