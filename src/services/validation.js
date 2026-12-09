export const PHONE_REGEX = /^0[0-9]{9}$/;
export const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export function sanitizePhoneInput(value) {
  return String(value || '').replace(/\D/g, '').slice(0, 10);
}

export function validatePhone(phone) {
  const val = (phone || '').trim();
  if (!val) return null;
  if (!PHONE_REGEX.test(val)) {
    return 'Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0 (ví dụ: 0987654321).';
  }
  return null;
}

export function validateEmail(email) {
  const val = (email || '').trim();
  if (!val) return null;
  if (!EMAIL_REGEX.test(val)) {
    return 'Email không đúng định dạng (ví dụ: ten@gmail.com).';
  }
  return null;
}

export function validateBanDocForm(form, ngayDangKyRef = null) {
  const hoTen = (form.hoTen || '').trim();
  if (hoTen.length < 2) {
    return 'Họ tên bạn đọc phải có ít nhất 2 ký tự.';
  }

  const phoneErr = validatePhone(form.soDienThoai);
  if (phoneErr) return phoneErr;

  const emailErr = validateEmail(form.email);
  if (emailErr) return emailErr;

  const today = new Date().toISOString().slice(0, 10);
  if (form.ngaySinh && form.ngaySinh >= today) {
    return 'Ngày sinh phải nhỏ hơn ngày hiện tại.';
  }

  const baseDate = ngayDangKyRef || today;
  if (form.ngayHetHan && form.ngayHetHan < baseDate) {
    return `Ngày hết hạn thẻ phải lớn hơn hoặc bằng ngày đăng ký (${baseDate}).`;
  }

  return null;
}

export function validateContactFields({ soDienThoai, email }) {
  return validatePhone(soDienThoai) || validateEmail(email);
}

