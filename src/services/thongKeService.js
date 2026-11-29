import axiosClient from '../api/axiosClient';
import ENDPOINTS from '../api/endpoints';

const thongKeService = {
  getThongKeSach: () => axiosClient.get(ENDPOINTS.THONG_KE.SACH),
  getSachDangMuon: () => axiosClient.get(ENDPOINTS.THONG_KE.DANG_MUON),
  getSachQuaHan: () => axiosClient.get(ENDPOINTS.THONG_KE.QUA_HAN),
  getLichSuMuonTra: () => axiosClient.get(ENDPOINTS.THONG_KE.LICH_SU),
  getTongTienPhat: () => axiosClient.get(ENDPOINTS.THONG_KE.TIEN_PHAT),
};

export default thongKeService;

