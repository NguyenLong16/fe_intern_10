/**
 * @file src/services/nhanvienService.js
 * @description
 * File này chứa tất cả các hàm để tương tác với API liên quan đến tài nguyên 'nhanvien'.
 * Mỗi hàm đều có khả năng hoạt động ở cả hai chế độ: 'mock' (dữ liệu giả) và 'real' (API thật),
 * tùy thuộc vào cấu hình trong `apiConfig.js`.
 */

import apiClient from './api';
import { message } from 'antd';
import { isMockApi } from '../config/apiConfig';

// ========================================
// DỮ LIỆU GIẢ (MOCK DATA) CHO NHÂN VIÊN
// ========================================
// Dữ liệu này chỉ được sử dụng khi API_MODE trong apiConfig.js là 'mock'.
// Nó giả lập một cơ sở dữ liệu nhỏ ngay trên trình duyệt.
let mockNhanVienData = [
    { id: 1, tenNhanVien: "Nguyễn Văn A", email: "a.nguyen@example.com", phongBan: "IT", chucVu: "Developer", soDienThoai: "0987654321", trangThai: "Đang làm việc" },
    { id: 2, tenNhanVien: "Trần Thị B", email: "b.tran@example.com", phongBan: "Marketing", chucVu: "Content Creator", soDienThoai: "0123456789", trangThai: "Đang làm việc" },
    { id: 3, tenNhanVien: "Lê Văn C", email: "c.le@example.com", phongBan: "HR", chucVu: "Recruiter", soDienThoai: "0912345678", trangThai: "Nghỉ việc" },
    { id: 4, tenNhanVien: "Phạm Thị D", email: "d.pham@example.com", phongBan: "Sales", chucVu: "Sales Executive", soDienThoai: "0905123456", trangThai: "Đang làm việc" },
    { id: 5, tenNhanVien: "Hoàng Văn E", email: "e.hoang@example.com", phongBan: "IT", chucVu: "System Admin", soDienThoai: "0934567890", trangThai: "Đang làm việc" },
    { id: 6, tenNhanVien: "Vũ Thị F", email: "f.vu@example.com", phongBan: "Finance", chucVu: "Accountant", soDienThoai: "0923456789", trangThai: "Đang làm việc" },
];
// Biến đếm để tạo ID cho nhân viên mới trong chế độ mock.
let nextId = mockNhanVienData.length + 1;

/**
 * Hàm giả lập một yêu cầu API bất đồng bộ.
 * @param {*} data - Dữ liệu sẽ được trả về.
 * @param {number} timeout - Thời gian trễ (miligiây) để giả lập độ trễ mạng.
 * @returns {Promise<{success: boolean, data: *}>}
 */
const mockApiCall = (data, timeout = 500) => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({ success: true, data });
        }, timeout);
    });
};

// ========================================
// CÁC HÀM API CHO NHÂN VIÊN
// ========================================

/**
 * Lấy danh sách tất cả nhân viên, có thể tìm kiếm theo tên.
 * @param {string} [searchText=''] - Từ khóa tìm kiếm tên nhân viên.
 * @returns {Promise<{success: boolean, data: Array, error?: string}>}
 */
export const getAllNhanVien = async (searchText = '') => {
    // --- Chế độ MOCK ---
    if (isMockApi()) {
        console.log("🔥 [Mock API] Gọi hàm getAllNhanVien với searchText:", searchText);
        // Lọc dữ liệu trong mảng mockNhanVienData nếu có searchText.
        const filteredData = searchText
            ? mockNhanVienData.filter(nv => nv.tenNhanVien.toLowerCase().includes(searchText.toLowerCase()))
            : mockNhanVienData;
        return mockApiCall(filteredData);
    }

    // --- Chế độ REAL API ---
    // Khi backend sẵn sàng, chỉ cần đổi API_MODE trong apiConfig.js là code bên dưới sẽ chạy.
    console.log("🚀 [Real API] Gọi API thật: getAllNhanVien");
    try {
        const params = searchText ? { tenNhanVien_like: searchText } : {};
        const response = await apiClient.get('/user', { params });
        return { success: true, data: response.data };
    } catch (error) {
        message.error('Lỗi khi tải danh sách nhân viên!');
        return { success: false, error: error.message };
    }
};

/**
 * Lấy thông tin chi tiết một nhân viên theo ID.
 * @param {number} id - ID của nhân viên cần lấy.
 * @returns {Promise<{success: boolean, data: Object, error?: string}>}
 */
export const getNhanVienById = async (id) => {
    // --- Chế độ MOCK ---
    if (isMockApi()) {
        console.log("🔥 [Mock API] Gọi hàm getNhanVienById với id:", id);
        const nhanVien = mockNhanVienData.find(nv => nv.id === id);
        return mockApiCall(nhanVien);
    }

    // --- Chế độ REAL API ---
    console.log("🚀 [Real API] Gọi API thật: getNhanVienById");
    try {
        const response = await apiClient.get(`/user/${id}`);
        return { success: true, data: response.data };
    } catch (error) {
        message.error('Không tìm thấy nhân viên!');
        return { success: false, error: error.message };
    }
};

/**
 * Tạo một nhân viên mới.
 * @param {Object} data - Dữ liệu của nhân viên mới.
 * @returns {Promise<{success: boolean, data: Object, error?: string}>}
 */
export const createNhanVien = async (data) => {
    // --- Chế độ MOCK ---
    if (isMockApi()) {
        console.log("🔥 [Mock API] Gọi hàm createNhanVien với data:", data);
        const newNhanVien = { ...data, id: nextId++ };
        mockNhanVienData.push(newNhanVien);
        message.success('Thêm nhân viên (mock) thành công!');
        return mockApiCall(newNhanVien);
    }

    // --- Chế độ REAL API ---
    console.log("🚀 [Real API] Gọi API thật: createNhanVien");
    try {
        const response = await apiClient.post('/nhanvien', data);
        message.success('Thêm nhân viên thành công!');
        return { success: true, data: response.data };
    } catch (error) {
        message.error('Lỗi khi thêm nhân viên!');
        return { success: false, error: error.message };
    }
};

/**
 * Cập nhật thông tin một nhân viên.
 * @param {number} id - ID của nhân viên cần cập nhật.
 * @param {Object} data - Dữ liệu mới cần cập nhật.
 * @returns {Promise<{success: boolean, data: Object, error?: string}>}
 */
export const updateNhanVien = async (id, data) => {
    // --- Chế độ MOCK ---
    if (isMockApi()) {
        console.log("🔥 [Mock API] Gọi hàm updateNhanVien với id và data:", id, data);
        mockNhanVienData = mockNhanVienData.map(nv => (nv.id === id ? { ...nv, ...data } : nv));
        message.success('Cập nhật nhân viên (mock) thành công!');
        const updatedNhanVien = mockNhanVienData.find(nv => nv.id === id);
        return mockApiCall(updatedNhanVien);
    }

    // --- Chế độ REAL API ---
    console.log("🚀 [Real API] Gọi API thật: updateNhanVien");
    try {
        const response = await apiClient.put(`/admin/update/${id}`, data);
        message.success('Cập nhật nhân viên thành công!');
        return { success: true, data: response.data };
    } catch (error) {
        message.error('Lỗi khi cập nhật nhân viên!');
        return { success: false, error: error.message };
    }
};

/**
 * Xóa một nhân viên.
 * @param {number} id - ID của nhân viên cần xóa.
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const deleteNhanVien = async (id) => {
    // --- Chế độ MOCK ---
    if (isMockApi()) {
        console.log("🔥 [Mock API] Gọi hàm deleteNhanVien với id:", id);
        mockNhanVienData = mockNhanVienData.filter(nv => nv.id !== id);
        message.success('Xóa nhân viên (mock) thành công!');
        return mockApiCall({ id });
    }

    // --- Chế độ REAL API ---
    console.log("🚀 [Real API] Gọi API thật: deleteNhanVien");
    try {
        await apiClient.delete(`/admin/${id}`);
        message.success('Xóa nhân viên thành công!');
        return { success: true };
    } catch (error) {
        message.error('Lỗi khi xóa nhân viên!');
        return { success: false, error: error.message };
    }
};