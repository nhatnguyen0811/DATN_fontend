import axiosClient from '../api/axiosClient';
import ENDPOINTS from '../api/endpoints';
import { createCrudService } from './crudServiceFactory';

export const sachService = {
  ...createCrudService(ENDPOINTS.SACH),
  search: (tuKhoa) => axiosClient.get(ENDPOINTS.SACH_TIM_KIEM, { params: { tuKhoa } }),
};

export const banSaoSachService = {
  ...createCrudService(ENDPOINTS.BAN_SAO_SACH),
  getByMaVach: (maVach) =>
    axiosClient.get(`${ENDPOINTS.BAN_SAO_SACH}/ma-vach/${encodeURIComponent(maVach)}`),
};

