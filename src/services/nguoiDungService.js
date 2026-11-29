import axiosClient from '../api/axiosClient';
import ENDPOINTS from '../api/endpoints';
import { createCrudService } from './crudServiceFactory';

export const banDocService = {
  ...createCrudService(ENDPOINTS.BAN_DOC),
  updateTrangThai: (id, trangThai) =>
    axiosClient.patch(`${ENDPOINTS.BAN_DOC}/${id}/trang-thai`, null, { params: { trangThai } }),
};

export const nhanVienService = createCrudService(ENDPOINTS.NHAN_VIEN);

export const taiKhoanService = {
  ...createCrudService(ENDPOINTS.TAI_KHOAN),
  updateTrangThai: (id, trangThai) =>
    axiosClient.patch(`${ENDPOINTS.TAI_KHOAN}/${id}/trang-thai`, null, { params: { trangThai } }),
};

