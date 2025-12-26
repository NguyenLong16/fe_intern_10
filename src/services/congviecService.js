import apiClient from './api';
import { message } from 'antd';
import { isMockApi } from '../config/apiConfig'; // Import isMockApi

// ========================================
// DỮ LIỆU GIẢ (MOCK DATA)
// ========================================
let mockCongViecData = [
  { id: 1, tenCongViec: "Thiết kế giao diện trang Dashboard", nguoiGiao: "Nguyễn Giám Đốc", ngayGiao: "2025-12-01", ngayKetThuc: "2025-12-15", doUuTien: "Cao", trangThai: "Đang thực hiện", tienDo: 70, nhanVien: "Phạm Thị D" },
  { id: 2, tenCongViec: "Viết bài blog về sản phẩm tháng 12", nguoiGiao: "Trần Trưởng Phòng", ngayGiao: "2025-12-05", ngayKetThuc: "2025-12-10", doUuTien: "Trung bình", trangThai: "Hoàn thành", tienDo: 100, nhanVien: "Trần Thị B" },
  { id: 3, tenCongViec: "Nâng cấp server database", nguoiGiao: "Nguyễn Giám Đốc", ngayGiao: "2025-12-02", ngayKetThuc: "2025-12-20", doUuTien: "Cao", trangThai: "Chưa bắt đầu", tienDo: 0, nhanVien: "Hoàng Văn E" },
  { id: 4, tenCongViec: "Tổ chức sự kiện cuối năm", nguoiGiao: "Trần Trưởng Phòng", ngayGiao: "2025-11-15", ngayKetThuc: "2025-12-25", doUuTien: "Cao", trangThai: "Đang thực hiện", tienDo: 40, nhanVien: "Trần Thị B" },
  { id: 5, tenCongViec: "Phỏng vấn ứng viên Frontend Developer", nguoiGiao: "Lê Văn C", ngayGiao: "2025-12-10", ngayKetThuc: "2025-12-12", doUuTien: "Thấp", trangThai: "Đang thực hiện", tienDo: 50, nhanVien: "Lê Văn C" },
  { id: 6, tenCongViec: "Báo cáo tài chính Q4", nguoiGiao: "Vũ Thị F", ngayGiao: "2025-12-18", ngayKetThuc: "2025-12-28", doUuTien: "Cao", trangThai: "Chưa bắt đầu", tienDo: 0, nhanVien: "Vũ Thị F" },
  { id: 7, tenCongViec: "Kiểm thử chức năng đăng nhập mới", nguoiGiao: "Lê Văn C", ngayGiao: "2025-12-20", ngayKetThuc: "2025-12-22", doUuTien: "Cao", trangThai: "Chưa bắt đầu", tienDo: 0, nhanVien: "Hoàng Văn E" },
  { id: 8, tenCongViec: "Tối ưu hóa hình ảnh trên trang chủ", nguoiGiao: "Trần Trưởng Phòng", ngayGiao: "2025-12-15", ngayKetThuc: "2025-12-25", doUuTien: "Trung bình", trangThai: "Đang thực hiện", tienDo: 30, nhanVien: "Phạm Thị D" },
  { id: 9, tenCongViec: "Nghiên cứu đối thủ cạnh tranh", nguoiGiao: "Nguyễn Giám Đốc", ngayGiao: "2025-12-01", ngayKetThuc: "2026-01-15", doUuTien: "Trung bình", trangThai: "Đang thực hiện", tienDo: 60, nhanVien: "Trần Thị B" },
  { id: 10, tenCongViec: "Lên kế hoạch marketing cho Q1/2026", nguoiGiao: "Trần Trưởng Phòng", ngayGiao: "2025-12-10", ngayKetThuc: "2026-01-10", doUuTien: "Cao", trangThai: "Chưa bắt đầu", tienDo: 0, nhanVien: "Trần Thị B" },
  { id: 11, tenCongViec: "Sửa lỗi hiển thị trên trình duyệt Safari", nguoiGiao: "Lê Văn C", ngayGiao: "2025-12-21", ngayKetThuc: "2025-12-23", doUuTien: "Cao", trangThai: "Đang thực hiện", tienDo: 85, nhanVien: "Hoàng Văn E" },
  { id: 12, tenCongViec: "Thiết kế bộ nhận diện thương hiệu mới", nguoiGiao: "Nguyễn Giám Đốc", ngayGiao: "2025-11-20", ngayKetThuc: "2025-12-30", doUuTien: "Cao", trangThai: "Hoàn thành", tienDo: 100, nhanVien: "Phạm Thị D" },
  { id: 13, tenCongViec: "Viết tài liệu hướng dẫn sử dụng API", nguoiGiao: "Lê Văn C", ngayGiao: "2025-12-15", ngayKetThuc: "2026-01-05", doUuTien: "Trung bình", trangThai: "Đang thực hiện", tienDo: 20, nhanVien: "Hoàng Văn E" },
  { id: 14, tenCongViec: "Chuẩn bị slide cho buổi họp cổ đông", nguoiGiao: "Vũ Thị F", ngayGiao: "2025-12-28", ngayKetThuc: "2026-01-05", doUuTien: "Cao", trangThai: "Chưa bắt đầu", tienDo: 0, nhanVien: "Vũ Thị F" },
  { id: 15, tenCongViec: "Khảo sát sự hài lòng của khách hàng", nguoiGiao: "Trần Trưởng Phòng", ngayGiao: "2026-01-02", ngayKetThuc: "2026-01-20", doUuTien: "Thấp", trangThai: "Chưa bắt đầu", tienDo: 0, nhanVien: "Trần Thị B" },
  // { id: 16, tenCongViec: "Xây dựng trang liên hệ mới", nguoiGiao: "Lê Văn C", ngayGiao: "2025-12-26", ngayKetThuc: "2025-12-31", doUuTien: "Trung bình", trangThai: "Hoàn thành", tienDo: 100, nhanVien: "Phạm Thị D" },
  // { id: 17, tenCongViec: "Phân tích hiệu suất website", nguoiGiao: "Nguyễn Giám Đốc", ngayGiao: "2026-01-01", ngayKetThuc: "2026-01-10", doUuTien: "Cao", trangThai: "Đang thực hiện", tienDo: 50, nhanVien: "Hoàng Văn E" },
  // { id: 18, tenCongViec: "Tạo chiến dịch email marketing Giáng Sinh", nguoiGiao: "Trần Trưởng Phòng", ngayGiao: "2025-12-05", ngayKetThuc: "2025-12-15", doUuTien: "Cao", trangThai: "Hoàn thành", tienDo: 100, nhanVien: "Trần Thị B" },
  // { id: 19, tenCongViec: "Cập nhật thư viện React lên phiên bản mới", nguoiGiao: "Lê Văn C", ngayGiao: "2026-01-10", ngayKetThuc: "2026-01-15", doUuTien: "Thấp", trangThai: "Chưa bắt đầu", tienDo: 0, nhanVien: "Hoàng Văn E" },
  // { id: 20, tenCongViec: "Họp team tổng kết năm 2025", nguoiGiao: "Nguyễn Giám Đốc", ngayGiao: "2025-12-29", ngayKetThuc: "2025-12-29", doUuTien: "Trung bình", trangThai: "Hoàn thành", tienDo: 100, nhanVien: "Lê Văn C" },
  // { id: 21, tenCongViec: "Đào tạo nhân viên mới", nguoiGiao: "Lê Văn C", ngayGiao: "2026-01-05", ngayKetThuc: "2026-01-10", doUuTien: "Trung bình", trangThai: "Chưa bắt đầu", tienDo: 0, nhanVien: "Lê Văn C" },
  // { id: 22, tenCongViec: "Mua sắm trang thiết bị văn phòng", nguoiGiao: "Vũ Thị F", ngayGiao: "2025-12-22", ngayKetThuc: "2025-12-26", doUuTien: "Thấp", trangThai: "Đang thực hiện", tienDo: 75, nhanVien: "Vũ Thị F" },
  // { id: 23, tenCongViec: "Nghiên cứu và đề xuất công nghệ mới", nguoiGiao: "Nguyễn Giám Đốc", ngayGiao: "2026-01-15", ngayKetThuc: "2026-02-15", doUuTien: "Trung bình", trangThai: "Chưa bắt đầu", tienDo: 0, nhanVien: "Hoàng Văn E" },
  // { id: 24, tenCongViec: "Tổ chức tiệc tân niên 2026", nguoiGiao: "Trần Trưởng Phòng", ngayGiao: "2026-01-10", ngayKetThuc: "2026-01-25", doUuTien: "Trung bình", trangThai: "Đang thực hiện", tienDo: 10, nhanVien: "Trần Thị B" },
  // { id: 25, tenCongViec: "Review và dọn dẹp mã nguồn cũ", nguoiGiao: "Lê Văn C", ngayGiao: "2026-01-20", ngayKetThuc: "2026-02-10", doUuTien: "Thấp", trangThai: "Chưa bắt đầu", tienDo: 0, nhanVien: "Hoàng Văn E" },
  { id: 26, tenCongViec: "Giải quyết các vấn đề tồn đọng từ khách hàng", nguoiGiao: "Vũ Thị F", ngayGiao: "2025-12-20", ngayKetThuc: "2026-01-20", doUuTien: "Cao", trangThai: "Đang thực hiện", tienDo: 45, nhanVien: "Phạm Thị D" }
];
let nextCongViecId = mockCongViecData.length + 1;

/**
 * Hàm giả lập gọi API, trả về Promise sau một khoảng thời gian
 * @param {*} data - Dữ liệu cần trả về
 * @param {number} timeout - Thời gian trễ (ms)
 * @returns {Promise}
 */
const mockApiCall = (data, timeout = 300) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({ success: true, data });
    }, timeout);
  });
};

// ==================== CÔNG VIỆC APIs ====================

// Lấy tất cả công việc
export const getProgressSummary = async () => {
  try {
    const res = await apiClient.get('/progress/summary');
    return { success: true, data: res.data.data };
  } catch (error) {
    return { success: false, error };
  }
};

export const getAllCongViec = async () => {
  const res = await apiClient.get('/tasks/all')
  return res.data.data;
};


// Lấy công việc theo ID
export const getCongViecById = async (id) => {
  // --- MOCK API ---
  if (isMockApi()) {
    console.log("🔥 [Mock API] Gọi hàm getCongViecById với id:", id);
    const congViec = mockCongViecData.find(cv => cv.id === id);
    return mockApiCall(congViec);
  }

  // --- REAL API ---
  console.log("🚀 [Real API] Calling real API: getCongViecById");
  try {
    const response = await apiClient.get(`/tasks/${id}`);
    return { success: true, data: response.data };
  } catch (error) {
    message.error('Không tìm thấy công việc!');
    return { success: false, error: error.message };
  }
};

// Thêm công việc mới
export const createCongViec = async (data) => {
  // --- MOCK API ---
  if (isMockApi()) {
    console.log("🔥 [Mock API] Gọi hàm createCongViec với data:", data);
    const newCongViec = { ...data, id: nextCongViecId++, tienDo: 0, trangThai: 'Chưa bắt đầu' };
    mockCongViecData.push(newCongViec);
    message.success('Thêm công việc (mock) thành công!');
    return mockApiCall(newCongViec);
  }

  // --- REAL API ---
  console.log("🚀 [Real API] Calling real API: createCongViec");
  try {
    const response = await apiClient.post('/congviec', data);
    message.success('Thêm công việc thành công!');
    return { success: true, data: response.data };
  } catch (error) {
    message.error('Lỗi khi thêm công việc!');
    return { success: false, error: error.message };
  }
};

// Cập nhật công việc
export const updateCongViec = async (id, data) => {
  // --- MOCK API ---
  if (isMockApi()) {
    console.log("🔥 [Mock API] Gọi hàm updateCongViec với id và data:", id, data);
    mockCongViecData = mockCongViecData.map(cv => (cv.id === id ? { ...cv, ...data } : cv));
    message.success('Cập nhật công việc (mock) thành công!');
    const updatedCongViec = mockCongViecData.find(cv => cv.id === id);
    return mockApiCall(updatedCongViec);
  }

  // --- REAL API ---
  console.log("🚀 [Real API] Calling real API: updateCongViec");
  try {
    const response = await apiClient.put(`/congviec/${id}`, data);
    message.success('Cập nhật công việc thành công!');
    return { success: true, data: response.data };
  } catch (error) {
    message.error('Lỗi khi cập nhật công việc!');
    return { success: false, error: error.message };
  }
};

// Xóa công việc
export const deleteCongViec = async (id) => {
  // --- MOCK API ---
  if (isMockApi()) {
    console.log("🔥 [Mock API] Gọi hàm deleteCongViec với id:", id);
    mockCongViecData = mockCongViecData.filter(cv => cv.id !== id);
    message.success('Xóa công việc (mock) thành công!');
    return mockApiCall({ id });
  }

  // --- REAL API ---
  console.log("🚀 [Real API] Calling real API: deleteCongViec");
  try {
    await apiClient.delete(`/congviec/${id}`);
    message.success('Xóa công việc thành công!');
    return { success: true };
  } catch (error) {
    message.error('Lỗi khi xóa công việc!');
    return { success: false, error: error.message };
  }
};