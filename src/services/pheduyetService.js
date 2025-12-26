// This service manages mock data for reports that need approval.

// Initial mock data for reports.
// In a real application, this data would come from a backend API.
let mockReports = [
  {
    id: 1,
    tenCongViec: "Fix bug login mobile",
    nguoiNop: "Trần Văn B",
    ngayNop: "2025-12-15",
    tienDo: 100,
    moTa: "Đã sửa lỗi API đăng nhập và cập nhật giao diện trên iOS theo yêu cầu.",
    fileDinhKem: {
      name: "fix_bug_report_final.pdf",
      url: "#"
    }
  },
  {
    id: 2,
    tenCongViec: "Thiết kế giao diện trang báo cáo",
    nguoiNop: "Nguyễn Văn A",
    ngayNop: "2025-12-14",
    tienDo: 100,
    moTa: "Hoàn thành thiết kế giao diện báo cáo công việc theo mockup mới nhất.",
    fileDinhKem: {
      name: "design_report_v2.pdf",
      url: "#"
    }
  },
  {
    id: 3,
    tenCongViec: "Báo cáo tổng hợp tháng 11",
    nguoiNop: "Lê Thị C",
    ngayNop: "2025-12-12",
    tienDo: 100,
    moTa: "Đã hoàn thành báo cáo tổng hợp tháng 11 theo yêu cầu của quản lý.",
    fileDinhKem: {
      name: "bao_cao_tong_hop_t11.docx",
      url: "#"
    }
  },
  {
    id: 4,
    tenCongViec: "Tích hợp cổng thanh toán ZaloPay",
    nguoiNop: "Phạm Văn D",
    ngayNop: "2025-12-11",
    tienDo: 100,
    moTa: "Hoàn thành task tích hợp ZaloPay, đã test và chạy ổn định.",
    fileDinhKem: null
  },
    {
    id: 5,
    tenCongViec: "Fix bug login mobile",
    nguoiNop: "Trần Văn B",
    ngayNop: "2025-12-15",
    tienDo: 100,
    moTa: "Đã sửa lỗi API đăng nhập và cập nhật giao diện trên iOS theo yêu cầu.",
    fileDinhKem: {
      name: "fix_bug_report_final.pdf",
      url: "#"
    }
  },
  {
    id: 6,
    tenCongViec: "Thiết kế giao diện trang báo cáo",
    nguoiNop: "Nguyễn Văn A",
    ngayNop: "2025-12-14",
    tienDo: 100,
    moTa: "Hoàn thành thiết kế giao diện báo cáo công việc theo mockup mới nhất.",
    fileDinhKem: {
      name: "design_report_v2.pdf",
      url: "#"
    }
  },
  {
    id: 7,
    tenCongViec: "Báo cáo tổng hợp tháng 11",
    nguoiNop: "Lê Thị C",
    ngayNop: "2025-12-12",
    tienDo: 100,
    moTa: "Đã hoàn thành báo cáo tổng hợp tháng 11 theo yêu cầu của quản lý.",
    fileDinhKem: {
      name: "bao_cao_tong_hop_t11.docx",
      url: "#"
    }
  },
  {
    id: 8,
    tenCongViec: "Tích hợp cổng thanh toán ZaloPay",
    nguoiNop: "Phạm Văn D",
    ngayNop: "2025-12-11",
    tienDo: 100,
    moTa: "Hoàn thành task tích hợp ZaloPay, đã test và chạy ổn định.",
    fileDinhKem: null
  },
];

/**
 * Simulates an API call with a delay.
 * @param {function} operation The function to execute after the delay.
 * @param {number} timeout The delay time in milliseconds.
 * @returns {Promise} A promise that resolves with the result of the operation.
 */
const mockApiCall = (operation, timeout = 300) => {
    return new Promise(resolve => {
        setTimeout(() => {
            const result = operation();
            resolve({ success: true, data: result });
        }, timeout);
    });
};

/**
 * Fetches all reports waiting for approval.
 * @returns {Promise<{success: boolean, data: Array}>} A promise that resolves to the list of reports.
 */
export const getReports = () => {
    return mockApiCall(() => mockReports);
};

/**
 * Fetches a single report by its ID.
 * @param {number} id The ID of the report to fetch.
 * @returns {Promise<{success: boolean, data: Object}>} A promise that resolves to the report object.
 */
export const getReportById = (id) => {
    return mockApiCall(() => mockReports.find(r => r.id === id));
};

/**
 * Processes a report (approves or rejects it) by removing it from the list.
 * @param {number} id The ID of the report to process.
 * @returns {Promise<{success: boolean, data: Object}>} A promise indicating success.
 */
export const processReport = (id) => {
    return mockApiCall(() => {
        mockReports = mockReports.filter(r => r.id !== id);
        return { id };
    });
};
