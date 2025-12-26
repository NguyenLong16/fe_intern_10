/**
 * @file src/services/api.js
 * @description
 * File này khởi tạo và cấu hình một 'instance' của axios, thư viện gọi API phổ biến.
 * Việc tạo một instance riêng giúp chúng ta có thể cấu hình chung cho tất cả các yêu cầu API,
 * như đặt URL cơ sở, header mặc định, và đặc biệt là các 'interceptors'.
 */

import axios from 'axios';
import { getApiUrl, isMockApi } from '../config/apiConfig';

// Lấy URL cơ sở của API từ file cấu hình.
// Bằng cách này, chúng ta chỉ cần thay đổi URL ở một nơi duy nhất.
const API_BASE_URL = getApiUrl();

// Tạo một axios instance với các cấu hình mặc định.
const apiClient = axios.create({
  baseURL: API_BASE_URL, // Tất cả các yêu cầu sẽ được gửi đến URL này.
  headers: {
    'Content-Type': 'application/json', // Định dạng dữ liệu mặc định là JSON.
  },
});

/**
 * =========================================================================
 * REQUEST INTERCEPTOR (Bộ chặn yêu cầu)
 * =========================================================================
 * Interceptor này sẽ "chặn" mọi yêu cầu API *trước khi* nó được gửi đi.
 * Mục đích chính ở đây là tự động đính kèm token xác thực vào header của mỗi yêu cầu.
 */
apiClient.interceptors.request.use(
  (config) => {
    // Luồng xử lý token khác nhau giữa API thật và giả.
    if (isMockApi()) {
      // API giả: Token được lưu cùng với thông tin người dùng trong 'currentUser'.
      const currentUser = localStorage.getItem('currentUser');
      if (currentUser) {
        const user = JSON.parse(currentUser);
        if (user.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      }
    } else {
      // API thật: Token được lưu riêng trong 'accessToken'.
      const token = localStorage.getItem('accessToken');
      if (token) {
        // Nếu có token, đính kèm vào header 'Authorization' theo chuẩn 'Bearer Token'.
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    // Trả về config đã được chỉnh sửa để yêu cầu được tiếp tục.
    return config;
  },
  (error) => {
    // Nếu có lỗi trong quá trình thiết lập yêu cầu, trả về một promise bị từ chối.
    return Promise.reject(error);
  }
);

/**
 * =========================================================================
 * RESPONSE INTERCEPTOR (Bộ chặn phản hồi)
 * =========================================================================
 * Interceptor này sẽ "chặn" mọi phản hồi từ API *trước khi* nó được trả về cho nơi gọi.
 * Mục đích chính là xử lý các lỗi chung, đặc biệt là lỗi xác thực (401 - Unauthorized).
 */
apiClient.interceptors.response.use(
  // Nếu phản hồi thành công (status 2xx), chỉ cần trả về response.
  (response) => response,
  
  // Nếu có lỗi, xử lý lỗi tại đây.
  async (error) => {
    // Chỉ xử lý lỗi 401 cho API thật.
    if (!isMockApi() && error.response?.status === 401) {
      // Lỗi 401 thường có nghĩa là token không hợp lệ hoặc đã hết hạn.
      // Xóa tất cả thông tin xác thực đã lưu trong localStorage.
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('currentUser');
      
      // Chuyển hướng người dùng về trang đăng nhập.
      // Sử dụng window.location.href để tải lại trang hoàn toàn, đảm bảo mọi state cũ bị xóa.
      window.location.href = '/login';
    }
    // Đối với các lỗi khác, hoặc khi đang dùng API giả, chỉ cần trả về lỗi để nơi gọi tự xử lý.
    return Promise.reject(error);
  }
);

// Xuất ra instance đã được cấu hình để các service khác có thể sử dụng.
export default apiClient;
