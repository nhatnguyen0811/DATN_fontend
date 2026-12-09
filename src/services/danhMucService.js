import ENDPOINTS from '../api/endpoints';
import { createCrudService } from './crudServiceFactory';

export const theLoaiService = createCrudService(ENDPOINTS.THE_LOAI);
export const tacGiaService = createCrudService(ENDPOINTS.TAC_GIA);
export const nhaXuatBanService = createCrudService(ENDPOINTS.NHA_XUAT_BAN);
export const nhaCungCapService = createCrudService(ENDPOINTS.NHA_CUNG_CAP);
export const keSachService = createCrudService(ENDPOINTS.KE_SACH);

