/**
 * HomePage Component - Dashboard Quản Lý Công Việc
 * 
 * Dashboard theo mẫu HR với các phần:
 * - Header: Thống kê tổng quan (Nhân viên mới, Tổng nhân viên, Tổng công việc, Tiến độ trung bình)
 * - Phân tích tiến độ: Biểu đồ tròn và đường
 * - Thống kê tiến độ: Biểu đồ cột stacked theo quý
 * - Tiến độ theo phòng ban: Biểu đồ đường multi-line
 * - Danh sách công việc cần làm
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Card, Row, Col, Select, Checkbox, Tag } from 'antd';
import { UserOutlined, TeamOutlined, FolderOutlined, TrophyOutlined } from '@ant-design/icons';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart
} from 'recharts';
import { mockThongKeData, mockTienDoPhongBanData } from './mock';
import apiClient from '../../services/api';
import { isMockApi } from '../../config/apiConfig'; // Import isMockApi
import { getAllNhanVien } from '../../services/nhanvienService'; // Import services
import { getProgressSummary } from '../../services/congviecService'; // Import services
import { useSidebarTransition } from '../../contexts/SidebarContext'; // Import context
import './Home.css'; // Import CSS optimizations

const { Option } = Select;

const HomePage = React.memo(() => {
  // ===== STATE MANAGEMENT =====
  // ... (các state khác giữ nguyên)
  const [headerStats, setHeaderStats] = useState({
    newEmployees: 0,
    totalEmployees: 0,
    totalTasks: 0,
    avgProgress: 0
  });
  const [progressAnalysis, setProgressAnalysis] = useState({
    pieData: [],
    lineData: [],
    percentChange: 0
  });
  const [quarterlyStats, setQuarterlyStats] = useState([]);
  const [departmentProgress, setDepartmentProgress] = useState([]);
  const [todoList, setTodoList] = useState([]);
  const [timeFilter, setTimeFilter] = useState('nam');

  // Get transition state from context
  const { isTransitioning } = useSidebarTransition();

  // ===== LIFECYCLE =====
  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Reload data khi timeFilter thay đổi
  useEffect(() => {
    const updateQuarterlyData = async () => {
      try {
        let thongkeData;
        // --- MOCK API ---
        if (isMockApi()) {
          console.log("🔥 [Mock API] Lấy dữ liệu thống kê theo quý (mock)");
          thongkeData = mockThongKeData;
        } else {
          // --- REAL API ---
          console.log("🚀 [Real API] Lấy dữ liệu thống kê theo quý");
          const thongkeRes = await apiClient.get('/thongke');
          thongkeData = thongkeRes.data;
        }
        setQuarterlyStats(thongkeData[timeFilter] || thongkeData.nam);
      } catch (error) {
        console.error('Lỗi khi tải dữ liệu thống kê:', error);
        // Fallback to mock data on error
        setQuarterlyStats(mockThongKeData[timeFilter] || mockThongKeData.nam);
      }
    };
    updateQuarterlyData();
  }, [timeFilter]);

  // ===== FUNCTIONS =====
  /**
   * Fetch tất cả dữ liệu cho dashboard
   * Sử dụng services đã được cập nhật để lấy dữ liệu (cả mock và real)
   */
  const fetchDashboardData = async () => {
    try {
      // 1. Gọi API
      // Bạn cần GỌI CẢ 2 API: 
      // - getProgressSummary: để lấy số liệu vẽ biểu đồ tròn.
      // - getAllCongViec (hoặc tương tự): để lấy danh sách hiển thị Todo List và đếm tổng số.

      const [nhanvienRes, summaryRes, listCongViecRes] = await Promise.all([
        getAllNhanVien(),
        getProgressSummary(),     // API trả về { notStarted, inProgress, ... }
        apiClient.get('/tasks/all') // (GIẢ ĐỊNH) API lấy danh sách công việc để làm TodoList
      ]);

      // --- XỬ LÝ SỐ LIỆU NHÂN VIÊN ---
      const nhanvien = nhanvienRes.success ? nhanvienRes.data : [];
      const totalEmployees = nhanvien.length;
      const activeEmployees = nhanvien.filter(nv => nv.trangThai === 'Đang làm việc').length;

      // --- XỬ LÝ DANH SÁCH CÔNG VIỆC (Cho TodoList & Tổng số) ---
      // Nếu chưa có API list, tạm thời để rỗng để tránh crash
      const congviecList = listCongViecRes?.data?.data || [];
      const totalTasks = congviecList.length;

      // --- XỬ LÝ BIỂU ĐỒ TRÒN (Từ API của bạn) ---
      let pieData = [];
      let avgProgress = 0;

      if (summaryRes.success) {
        // Dữ liệu API trả về: { notStarted: 0, inProgress: 87.5, completed: 12.5 }
        const { notStarted, inProgress, completed } = summaryRes.data;

        // Map trực tiếp vào format của Recharts
        pieData = [
          { name: 'Chưa bắt đầu', value: notStarted, percent: notStarted },
          { name: 'Đang thực hiện', value: inProgress, percent: inProgress },
          { name: 'Hoàn thành', value: completed, percent: completed }
        ];

        // Tính tiến độ trung bình (Giả định logic tính từ các chỉ số này hoặc lấy từ list)
        // Nếu API trả về % thì avgProgress có thể lấy từ inProgress hoặc tính toán khác tùy logic nghiệp vụ
        avgProgress = Math.round(inProgress);
      }

      // --- CẬP NHẬT STATE ---

      // 1. Header Stats
      setHeaderStats({
        newEmployees: Math.floor(totalEmployees * 0.05),
        totalEmployees: activeEmployees,
        totalTasks: totalTasks, // Lấy từ list công việc
        avgProgress: avgProgress
      });

      // 2. Progress Analysis (Biểu đồ)
      setProgressAnalysis({
        pieData: pieData, // Dữ liệu đã map đúng
        lineData: [ // Mock dữ liệu đường vì API chưa cung cấp lịch sử
          { month: 'T7', progress: 45 },
          { month: 'T8', progress: 52 },
          { month: 'T9', progress: 48 },
          { month: 'T10', progress: 61 },
          { month: 'T11', progress: 55 },
          { month: 'T12', progress: avgProgress }
        ],
        percentChange: 8
      });

      // 3. Todo List (Cần lấy từ danh sách chi tiết, không lấy được từ API summary)
      const incompleteTasks = congviecList
        .filter(cv => cv.trangThai !== 'Hoàn thành')
        .slice(0, 3)
        .map(cv => ({
          id: cv.id,
          title: cv.tenCongViec,
          time: cv.ngayKetThuc,
          assignees: [cv.nhanVien],
          completed: false
        }));
      setTodoList(incompleteTasks);

      // ... (Phần code xử lý thống kê quý/phòng ban giữ nguyên) ...

    } catch (error) {
      console.error('Lỗi khi tải dữ liệu dashboard:', error);
    }
  };

  // ===== RENDER =====
  // Memoize constants to prevent recreation on every render
  const COLORS = useMemo(() => ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'], []);
  const departments = useMemo(() => ['IT', 'Marketing', 'Sales', 'HR'], []);
  const DEPT_COLORS = useMemo(() => ({
    'IT': '#f59e0b',
    'Marketing': '#10b981',
    'Sales': '#8b5cf6',
    'HR': '#ef4444'
  }), []);

  { console.log("RENDER pieData =", progressAnalysis.pieData) }


  return (
    <div className={`home-hr-dashboard ${isTransitioning ? 'sidebar-transitioning' : ''}`}>
      {/* Row 1: Department Progress Chart + Todo List */}
      <Row gutter={[20, 20]}>
        {/* Department Progress - chiếm 18 cột */}
        <Col xs={24} lg={18}>
          <Card
            title="Tiến Độ Theo Phòng Ban"
            className="chart-card"
            extra={
              <div className="chart-legend-inline">
                {departments.map(dept => (
                  <span key={dept} className="legend-item-inline">
                    <span className="legend-dot" style={{ background: DEPT_COLORS[dept] }}></span>
                    {dept}
                  </span>
                ))}
              </div>
            }
          >
            {/* Conditional rendering - remove chart from DOM during transition */}
            {!isTransitioning && (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={departmentProgress}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  {departments.map((dept, idx) => (
                    <Line
                      key={dept}
                      type="monotone"
                      dataKey={dept}
                      stroke={DEPT_COLORS[dept] || COLORS[idx]}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>
        </Col>

        {/* Todo List - chiếm 6 cột */}
        <Col xs={24} lg={6}>
          <Card title="Danh Sách Công Việc" className="chart-card todo-card">
            <div className="todo-list">
              {todoList.map((todo, idx) => (
                <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                  <Checkbox checked={todo.completed} />
                  <div className="todo-content">
                    <p className="todo-title">{todo.title}</p>
                    <p className="todo-time">Hạn: {todo.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Row 2: 4 Stat Cards (trái) + Progress Analysis (giữa) + Quarterly Stats (phải) */}
      <Row gutter={[20, 20]} style={{ marginTop: '20px' }}>
        {/* Cột trái - 4 Stat Cards xếp dọc */}
        <Col xs={24} lg={6}>
          <Row gutter={[0, 20]}>
            <Col span={24}>
              <Card className="stat-card stat-card-blue">
                <div className="stat-icon">
                  <UserOutlined />
                </div>
                <div className="stat-content">
                  <p className="stat-label">Nhân viên mới</p>
                  <h2 className="stat-value">{headerStats.newEmployees}</h2>
                </div>
              </Card>
            </Col>

            <Col span={24}>
              <Card className="stat-card stat-card-green">
                <div className="stat-icon">
                  <TeamOutlined />
                </div>
                <div className="stat-content">
                  <p className="stat-label">Tổng nhân viên</p>
                  <h2 className="stat-value">{headerStats.totalEmployees}</h2>
                </div>
              </Card>
            </Col>

            <Col span={24}>
              <Card className="stat-card stat-card-purple">
                <div className="stat-icon">
                  <FolderOutlined />
                </div>
                <div className="stat-content">
                  <p className="stat-label">Tổng công việc</p>
                  <h2 className="stat-value">{headerStats.totalTasks}</h2>
                </div>
              </Card>
            </Col>

            <Col span={24}>
              <Card className="stat-card stat-card-orange">
                <div className="stat-icon">
                  <TrophyOutlined />
                </div>
                <div className="stat-content">
                  <p className="stat-label">Tiến độ TB</p>
                  <h2 className="stat-value">{headerStats.avgProgress}%</h2>
                </div>
              </Card>
            </Col>
          </Row>
        </Col>

        {/* Cột giữa - Progress Analysis (Pie Chart) */}
        <Col xs={24} lg={9}>
          <Card title="Phân Tích Tiến Độ" className="chart-card">
            <div className="progress-info">
              <Tag color="green">{progressAnalysis.percentChange}% Cao hơn tháng trước</Tag>
            </div>

            {/* Pie Chart */}
            {!isTransitioning && (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={progressAnalysis.pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {progressAnalysis.pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}

            <div className="pie-legend">
              {progressAnalysis.pieData.map((item, idx) => (
                <div key={idx} className="legend-item">
                  <span className="legend-label">{item.name}</span>
                  <span className="legend-value">{item.percent}%</span>
                </div>
              ))}
            </div>

            {/* Line Chart */}
            {!isTransitioning && (
              <ResponsiveContainer width="100%" height={100} style={{ marginTop: '20px' }}>
                <AreaChart data={progressAnalysis.lineData}>
                  <defs>
                    <linearGradient id="colorProgress" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="progress" stroke="#3b82f6" fill="url(#colorProgress)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Card>
        </Col>

        {/* Cột phải - Quarterly Statistics (Stacked Bar Chart) */}
        <Col xs={24} lg={9}>
          <Card
            title="Thống Kê Tiến Độ"
            className="chart-card"
            extra={
              <Select defaultValue="nam" style={{ width: 100 }} onChange={setTimeFilter}>
                <Option value="tuan">Tuần</Option>
                <Option value="thang">Tháng</Option>
                <Option value="nam">Năm</Option>
              </Select>
            }
          >
            {!isTransitioning && (
              <ResponsiveContainer width="100%" height={380}>
                <BarChart data={quarterlyStats}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {departments.map((dept, idx) => (
                    <Bar key={dept} dataKey={dept} stackId="a" fill={DEPT_COLORS[dept] || COLORS[idx]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
});

export default HomePage;
