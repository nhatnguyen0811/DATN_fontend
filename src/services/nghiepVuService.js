import axiosClient from '../api/axiosClient';
import ENDPOINTS from '../api/endpoints';
import { createCrudService } from './crudServiceFactory';

export const phieuMuonService = {
  ...createCrudService(ENDPOINTS.PHIEU_MUON),
  lapPhieuMuon: (payload) => axiosClient.post(`${ENDPOINTS.PHIEU_MUON}/lap-phieu`, payload),
  huyPhieuMuon: (id) => axiosClient.patch(`${ENDPOINTS.PHIEU_MUON}/${id}/huy`),
};

export const phieuTraService = {
  ...createCrudService(ENDPOINTS.PHIEU_TRA),
  traSach: (payload) => axiosClient.post(`${ENDPOINTS.PHIEU_TRA}/tra-sach`, payload),
};

export const datTruocService = {
  ...createCrudService(ENDPOINTS.DAT_TRUOC),
  updateTrangThai: (id, trangThai) =>
    axiosClient.patch(`${ENDPOINTS.DAT_TRUOC}/${id}/trang-thai`, null, { params: { trangThai } }),
};

export const phieuPhatService = {
  ...createCrudService(ENDPOINTS.PHIEU_PHAT),
  thanhToan: (id) => axiosClient.patch(`${ENDPOINTS.PHIEU_PHAT}/${id}/thanh-toan`),
  mienPhat: (id) => axiosClient.patch(`${ENDPOINTS.PHIEU_PHAT}/${id}/mien`),
};

export const phieuNhapService = {
  ...createCrudService(ENDPOINTS.PHIEU_NHAP),
  xepKe: (id, payload) => axiosClient.put(`${ENDPOINTS.PHIEU_NHAP}/${id}/xep-ke`, payload),
};

