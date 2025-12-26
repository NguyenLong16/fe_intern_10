/**
 * @file src/constants/taskConstants.js
 * @description File này chứa các hằng số dùng chung liên quan đến công việc.
 * Việc tập trung các hằng số vào một chỗ giúp dễ dàng quản lý, chỉnh sửa và đảm bảo tính nhất quán trên toàn bộ ứng dụng.
 */

// ========================================
// MỨC ĐỘ ƯU TIÊN
// ========================================

/**
 * Danh sách các mức độ ưu tiên của công việc.
 * Dùng cho các component Select, Filter.
 * @type {string[]}
 */
export const PRIORITY_OPTIONS = ["Cao", "Trung bình", "Thấp"];

/**
 * Đối tượng ánh xạ giữa mức độ ưu tiên và màu sắc hiển thị.
 * Dùng cho component Tag của Ant Design.
 * @type {Object.<string, string>}
 */
export const PRIORITY_COLORS = { 
  "Cao": "red", 
  "Trung bình": "orange", 
  "Thấp": "green" 
};

// ========================================
// TRẠNG THÁI CÔNG VIỆC
// ========================================

/**
 * Danh sách các trạng thái của công việc.
 * Dùng cho các component Select, Filter.
 * @type {string[]}
 */
export const STATUS_OPTIONS = ["Chưa bắt đầu", "Đang thực hiện", "Chưa hoàn thành", "Hoàn thành", "Chậm tiến độ"];

/**
 * Đối tượng ánh xạ giữa trạng thái công việc và màu sắc hiển thị.
 * Dùng cho component Tag của Ant Design.
 * @type {Object.<string, string>}
 */
export const STATUS_COLORS = { 
  "Chưa bắt đầu": "default", 
  "Đang thực hiện": "blue", 
  "Chưa hoàn thành": "gold", 
  "Hoàn thành": "green", 
  "Chậm tiến độ": "red" 
};
