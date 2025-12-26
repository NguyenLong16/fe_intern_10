// ========================================
// DỮ LIỆU GIẢ (MOCK DATA) CHO CÔNG VIỆC
// ========================================
export let mockCongViecData = [
  { id: 1, tenCongViec: "Thiết kế giao diện trang Dashboard", nguoiGiao: "Nguyễn Giám Đốc", ngayGiao: "2025-12-01", ngayKetThuc: "2025-12-15", doUuTien: "Cao", trangThai: "Đang thực hiện", tienDo: 70, nhanVien: "Phạm Thị D" },
  { id: 2, tenCongViec: "Viết bài blog về sản phẩm tháng 12", nguoiGiao: "Trần Trưởng Phòng", ngayGiao: "2025-12-05", ngayKetThuc: "2025-12-10", doUuTien: "Trung bình", trangThai: "Hoàn thành", tienDo: 100, nhanVien: "Trần Thị B" },
  { id: 3, tenCongViec: "Nâng cấp server database", nguoiGiao: "Nguyễn Giám Đốc", ngayGiao: "2025-12-02", ngayKetThuc: "2025-12-20", doUuTien: "Cao", trangThai: "Chưa bắt đầu", tienDo: 0, nhanVien: "Hoàng Văn E" },
  { id: 4, tenCongViec: "Tổ chức sự kiện cuối năm", nguoiGiao: "Trần Trưởng Phòng", ngayGiao: "2025-11-15", ngayKetThuc: "2025-12-25", doUuTien: "Cao", trangThai: "Đang thực hiện", tienDo: 40, nhanVien: "Trần Thị B" },
  { id: 5, tenCongViec: "Phỏng vấn ứng viên Frontend Developer", nguoiGiao: "Lê Văn C", ngayGiao: "2025-12-10", ngayKetThuc: "2025-12-12", doUuTien: "Thấp", trangThai: "Đang thực hiện", tienDo: 50, nhanVien: "Lê Văn C" },
  { id: 6, tenCongViec: "Báo cáo tài chính Q4", nguoiGiao: "Vũ Thị F", ngayGiao: "2025-12-18", ngayKetThuc: "2025-12-28", doUuTien: "Cao", trangThai: "Chưa bắt đầu", tienDo: 0, nhanVien: "Vũ Thị F" },
  { id: 7, tenCongViec: "Thiết kế giao diện trang Dashboard", nguoiGiao: "Nguyễn Giám Đốc", ngayGiao: "2025-12-01", ngayKetThuc: "2025-12-15", doUuTien: "Cao", trangThai: "Đang thực hiện", tienDo: 70, nhanVien: "Phạm Thị D" },
  { id: 8, tenCongViec: "Viết bài blog về sản phẩm tháng 12", nguoiGiao: "Trần Trưởng Phòng", ngayGiao: "2025-12-05", ngayKetThuc: "2025-12-10", doUuTien: "Trung bình", trangThai: "Hoàn thành", tienDo: 100, nhanVien: "Trần Thị B" },
  { id: 9, tenCongViec: "Nâng cấp server database", nguoiGiao: "Nguyễn Giám Đốc", ngayGiao: "2025-12-02", ngayKetThuc: "2025-12-20", doUuTien: "Cao", trangThai: "Chưa bắt đầu", tienDo: 0, nhanVien: "Hoàng Văn E" },
  { id: 10, tenCongViec: "Tổ chức sự kiện cuối năm", nguoiGiao: "Trần Trưởng Phòng", ngayGiao: "2025-11-15", ngayKetThuc: "2025-12-25", doUuTien: "Cao", trangThai: "Đang thực hiện", tienDo: 40, nhanVien: "Trần Thị B" },
  { id: 11, tenCongViec: "Phỏng vấn ứng viên Frontend Developer", nguoiGiao: "Lê Văn C", ngayGiao: "2025-12-10", ngayKetThuc: "2025-12-12", doUuTien: "Thấp", trangThai: "Đang thực hiện", tienDo: 50, nhanVien: "Lê Văn C" },
  { id: 12, tenCongViec: "Báo cáo tài chính Q4", nguoiGiao: "Vũ Thị F", ngayGiao: "2025-12-18", ngayKetThuc: "2025-12-28", doUuTien: "Cao", trangThai: "Chưa bắt đầu", tienDo: 0, nhanVien: "Vũ Thị F" }
];
export let nextCongViecId = mockCongViecData.length + 1;

/**
 * Hàm giả lập gọi API, trả về Promise sau một khoảng thời gian
 * @param {*} data - Dữ liệu cần trả về
 * @param {number} timeout - Thời gian trễ (ms)
 * @returns {Promise}
 */
export const mockApiCall = (data, timeout = 300) => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({ success: true, data });
        }, timeout);
    });
};