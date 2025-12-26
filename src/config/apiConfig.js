/**
 * @file src/config/apiConfig.js
 * @description
 * File cấu hình trung tâm cho các kết nối API.
 * Cho phép dễ dàng chuyển đổi giữa môi trường API thật (real) và môi trường dữ liệu giả (mock).
 * Điều này rất hữu ích cho việc phát triển và kiểm thử giao diện mà không cần phụ thuộc vào backend.
 */

// ========================================
// CẤU HÌNH CHẾ ĐỘ API
// ========================================

/**
 * Biến để xác định chế độ hoạt động của API.
 * - 'mock': Ứng dụng sẽ sử dụng dữ liệu giả được định nghĩa sẵn trong các file service.
 * - 'real': Ứng dụng sẽ gửi yêu cầu đến backend thật.
 * 
 * ==> THAY ĐỔI GIÁ TRỊ NÀY KHI BẠN MUỐN CHUYỂN ĐỔI MÔI TRƯỜNG
 */
export const API_MODE = 'real'; // 'mock' hoặc 'real'

/**
 * Lưu trữ các URL của backend cho từng môi trường.
 */
export const API_URLS = {
  // URL cho môi trường mock, thường là một json-server hoặc một địa chỉ giả lập.
  mock: 'http://localhost:5000',

  // URL cho backend thật khi đã sẵn sàng.
  real: 'https://localhost:5098/api'
};

// ========================================
// CÁC HÀM HELPER
// ========================================

/**
 * Lấy URL của API dựa trên `API_MODE` hiện tại.
 * @returns {string} URL của API sẽ được sử dụng.
 */
export const getApiUrl = () => API_URLS[API_MODE];

/**
 * Kiểm tra xem ứng dụng có đang ở chế độ mock hay không.
 * @returns {boolean} True nếu đang dùng API giả.
 */
export const isMockApi = () => API_MODE === 'mock';

/**
 * Kiểm tra xem ứng dụng có đang ở chế độ real hay không.
 * @returns {boolean} True nếu đang dùng API thật.
 */
export const isRealApi = () => API_MODE === 'real';

// ========================================
// LOG THÔNG TIN KẾT NỐI KHI KHỞI ĐỘNG
// ========================================
// Giúp lập trình viên biết rõ ứng dụng đang kết nối đến đâu ngay khi mở console.
console.log('========================================');
console.log(`🔌 Chế độ API (API MODE): ${API_MODE.toUpperCase()}`);
console.log(`🌐 URL API đang dùng: ${getApiUrl()}`);
console.log('========================================');

