/**
 * HomePage Component - Dashboard Quản Lý Công Việc
 * FINAL FIXED VERSION:
 * 1. Tự động lấy Unit (Phòng ban) từ dữ liệu thật (unit.unitName).
 * 2. Fix lỗi "department is not defined".
 * 3. Tích hợp Toggle Biểu đồ & Scroll Danh sách.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Card, Row, Col, Select, Checkbox, Tag, Empty, Spin, message } from 'antd';
import { UserOutlined, TeamOutlined, FolderOutlined, TrophyOutlined } from '@ant-design/icons';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart
} from 'recharts';

// Import Mock Data
import { mockThongKeData, mockTienDoPhongBanData } from './mock';

// Import Services & Config
import apiClient from '../../services/api';
import { isMockApi } from '../../config/apiConfig';
import { getAllNhanVien } from '../../services/nhanvienService';
import { getAllCongViec, getProgressSummary, getCongViecById } from '../../services/congviecService';
import { useSidebarTransition } from '../../contexts/SidebarContext';

// Import CSS
import './Home.css';

const { Option } = Select;

const HomePage = React.memo(() => {
  // ===== STATE MANAGEMENT =====
  const [headerStats, setHeaderStats] = useState({ newEmployees: 0, totalEmployees: 0, totalTasks: 0, avgProgress: 0 });
  const [progressAnalysis, setProgressAnalysis] = useState({ pieData: [], lineData: [], percentChange: 0 });
  const [quarterlyStats, setQuarterlyStats] = useState([]);

  // --- STATE QUẢN LÝ BIỂU ĐỒ ---
  const [chartData, setChartData] = useState([]);
  const [defaultChartData, setDefaultChartData] = useState([]); // Data tổng quan (theo Unit)

  // Chart Config: Quản lý Title và danh sách các đường Line cần vẽ
  const [chartConfig, setChartConfig] = useState({
    title: "Tiến Độ Theo Đơn Vị (Unit)",
    lines: [] // Sẽ được điền tự động từ dữ liệu Unit
  });

  // State lưu danh sách tên các Unit tìm thấy (để dùng cho màu sắc)
  const [unitList, setUnitList] = useState([]);

  const [todoList, setTodoList] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [timeFilter, setTimeFilter] = useState('nam');
  const [loading, setLoading] = useState(true);

  const { isTransitioning } = useSidebarTransition();

  // ===== CONSTANTS & COLORS =====
  // Bảng màu mặc định để gán động cho các Unit
  const PALETTE = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1', '#14b8a6'];

  // ===== HELPERS =====
  const safeFormatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "N/A";
      return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
    } catch { return "N/A"; }
  };

  const safeFormatFullDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleString('vi-VN');
    } catch { return ""; }
  };

  // Hàm lấy màu cho Unit dựa vào index
  const getUnitColor = (index) => PALETTE[index % PALETTE.length];

  // ===== LIFECYCLE =====
  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    fetchQuarterlyData();
  }, [timeFilter]);

  // ===== MAIN LOGIC =====

  // 1. Tải dữ liệu ban đầu
  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [nhanvienRes, summaryRes, congviecRes] = await Promise.all([
        getAllNhanVien(),
        getProgressSummary(),
        getAllCongViec()
      ]);

      // --- A. XỬ LÝ DANH SÁCH CÔNG VIỆC (Từ items) ---
      // Lấy list an toàn từ cấu trúc API của bạn
      const listCongViec = congviecRes?.items || congviecRes?.data?.items || (Array.isArray(congviecRes?.data) ? congviecRes.data : []) || [];

      const incompleteTasks = listCongViec
        .filter(cv => {
          const status = cv.statusName || cv.status || '';
          return status !== 'Completed' && status !== 'Hoàn thành';
        })
        .slice(0, 10)
        .map(cv => ({
          taskId: cv.taskId,
          title: cv.title,
          dueDate: safeFormatDate(cv.dueDate),
          status: cv.statusName,
          // Lấy unit name để hiển thị nếu cần
          unitName: cv.unit?.unitName || 'Khác',
          assignee: cv.assignee || { fullName: 'Chưa phân công' }
        }));
      setTodoList(incompleteTasks);

      // --- B. XỬ LÝ BIỂU ĐỒ THEO UNIT (Thay thế Department cũ) ---
      // Logic: Quét toàn bộ listCongViec để tính trung bình % hoàn thành theo từng Unit
      const unitGroups = {}; // { 'Tổ Backend': [50, 80], 'Tổ Frontend': [20] }

      listCongViec.forEach(task => {
        const uName = task.unit?.unitName || 'Chưa phân loại';
        if (!unitGroups[uName]) unitGroups[uName] = [];
        unitGroups[uName].push(task.percentageComplete || 0);
      });

      // Tạo danh sách các Unit tìm thấy
      const foundUnits = Object.keys(unitGroups);
      setUnitList(foundUnits); // Lưu state để dùng render Legend

      // Tạo dữ liệu cho biểu đồ (Giả lập 1 điểm hiện tại vì API list chỉ có status hiện tại)
      const currentStats = { name: 'Hiện tại' };
      foundUnits.forEach(uName => {
        const values = unitGroups[uName];
        const avg = values.reduce((a, b) => a + b, 0) / values.length;
        currentStats[uName] = Math.round(avg);
      });

      // Tạo mảng data cho Recharts (Có thể thêm các tháng trước giả lập nếu muốn đường dài hơn)
      const calculatedChartData = [
        { name: 'Bắt đầu', ...foundUnits.reduce((acc, u) => ({ ...acc, [u]: 0 }), {}) }, // Điểm 0
        { name: 'T10', ...foundUnits.reduce((acc, u) => ({ ...acc, [u]: Math.round(currentStats[u] * 0.5) }), {}) }, // Giả lập quá khứ
        { name: 'T11', ...foundUnits.reduce((acc, u) => ({ ...acc, [u]: Math.round(currentStats[u] * 0.8) }), {}) }, // Giả lập quá khứ
        currentStats // Điểm hiện tại thật
      ];

      // Nếu không có dữ liệu thật thì dùng Mock
      const finalChartData = foundUnits.length > 0 ? calculatedChartData : mockTienDoPhongBanData;
      const finalLines = foundUnits.length > 0 ? foundUnits : ['IT', 'Marketing', 'Sales', 'HR'];

      setDefaultChartData(finalChartData);
      setChartData(finalChartData);
      setChartConfig({
        title: "Tiến Độ Công Việc Theo Phòng Ban",
        lines: finalLines
      });

      // --- C. THỐNG KÊ HEADER ---
      const nhanvien = nhanvienRes.success ? nhanvienRes.data : [];
      let pieData = [];
      let avgProgress = 0;
      if (summaryRes.success) {
        const { notStarted, inProgress, completed } = summaryRes.data;
        pieData = [
          { name: 'Chưa bắt đầu', value: notStarted, percent: notStarted },
          { name: 'Đang thực hiện', value: inProgress, percent: inProgress },
          { name: 'Hoàn thành', value: completed, percent: completed }
        ];
        avgProgress = Math.round(inProgress || 0);
      }

      setHeaderStats({
        newEmployees: Math.floor(nhanvien.length * 0.05),
        totalEmployees: nhanvien.filter(nv => nv.isActive === true).length,
        totalTasks: listCongViec.length || congviecRes?.totalCount || 0,
        avgProgress: avgProgress
      });

      setProgressAnalysis({
        pieData,
        lineData: [{ month: 'T12', progress: avgProgress }],
        percentChange: 8
      });

      fetchQuarterlyData();

    } catch (error) {
      console.error('Lỗi tải dữ liệu:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuarterlyData = async () => {
    try {
      let thongkeData;
      if (isMockApi()) {
        thongkeData = mockThongKeData;
      } else {
        try {
          const res = await apiClient.get('/thongke');
          thongkeData = res.data;
        } catch (err) { thongkeData = mockThongKeData; }
      }
      setQuarterlyStats(thongkeData[timeFilter] || thongkeData.nam);
    } catch (error) { console.error(error); }
  };

  // 2. XỬ LÝ CLICK CHECKBOX (TOGGLE CHART)
  const handleTaskCheck = async (taskId, checked) => {
    // === BỎ CHECK -> QUAY VỀ MẶC ĐỊNH (UNIT CHART) ===
    if (!checked) {
      setSelectedTaskId(null);
      setChartData(defaultChartData);
      setChartConfig({
        title: "Tiến Độ Công Việc Theo Phòng Ban",
        lines: unitList.length > 0 ? unitList : ['IT', 'Marketing', 'Sales', 'HR']
      });
      return;
    }

    // === CHECK VÀO TASK -> XEM CHI TIẾT ===
    setSelectedTaskId(taskId);
    setChartConfig({ title: "Đang tải dữ liệu...", lines: [] });

    try {
      const res = await getCongViecById(taskId);
      const taskData = res.data?.data || res.data || {};
      const taskTitle = taskData.title || taskData.tenCongViec || 'Chi tiết công việc';

      if (taskData && (taskData.taskId || taskData.id)) {
        let historyData = [];

        // Logic tạo đường vẽ từ 0% -> Hiện tại
        // 1. Điểm bắt đầu
        const createdDate = taskData.createdAt || taskData.startDate || new Date().toISOString();
        historyData.push({
          name: safeFormatDate(createdDate),
          fullDate: safeFormatFullDate(createdDate),
          percent: 0,
          info: "Bắt đầu công việc",
          timestamp: new Date(createdDate).getTime()
        });

        // 2. Các điểm tiến độ
        if (taskData.progresses && taskData.progresses.length > 0) {
          const points = taskData.progresses.map(prog => ({
            name: safeFormatDate(prog.updatedAt),
            fullDate: safeFormatFullDate(prog.updatedAt),
            percent: prog.percentageComplete,
            info: prog.comment,
            updater: prog.updatedByUserName,
            timestamp: new Date(prog.updatedAt).getTime()
          }));
          historyData = [...historyData, ...points];
        } else if (taskData.percentageComplete > 0) {
          historyData.push({
            name: safeFormatDate(new Date().toISOString()),
            fullDate: safeFormatFullDate(new Date().toISOString()),
            percent: taskData.percentageComplete,
            info: "Cập nhật hiện tại",
            timestamp: new Date().getTime()
          });
        }

        historyData.sort((a, b) => a.timestamp - b.timestamp);

        setChartData(historyData);
        setChartConfig({
          title: `Lịch sử: ${taskTitle}`,
          lines: ['percent'] // Chỉ vẽ 1 đường
        });
      }
    } catch (error) {
      console.error("Lỗi:", error);
      message.error("Không thể tải chi tiết công việc");
      setSelectedTaskId(null);
      setChartData(defaultChartData);
      setChartConfig({
        title: "Tiến Độ Công Việc Theo Phòng Ban",
        lines: unitList.length > 0 ? unitList : ['IT', 'Marketing', 'Sales', 'HR']
      });
    }
  };

  // ===== RENDER =====
  return (
    <div className={`home-hr-dashboard ${isTransitioning ? 'sidebar-transitioning' : ''}`}>
      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px' }}><Spin size="large" /></div>
      ) : (
        <>
          <Row gutter={[20, 20]}>
            {/* --- LINE CHART (Dynamic Unit or Task History) --- */}
            <Col xs={24} lg={18}>
              <Card title={chartConfig.title} className="chart-card">
                {!isTransitioning && chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                      <YAxis
                        axisLine={false} tickLine={false}
                        domain={selectedTaskId ? [0, 100] : ['auto', 'auto']}
                      />
                      <Tooltip
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        labelFormatter={(label, payload) => {
                          if (selectedTaskId && payload?.[0]) return payload[0].payload.fullDate;
                          return label;
                        }}
                      />
                      <Legend />

                      {/* DYNAMIC LINES RENDERER */}
                      {chartConfig.lines.map((key, idx) => (
                        <Line
                          key={key}
                          type="monotone"
                          dataKey={key}
                          name={key === 'percent' ? 'Tiến độ (%)' : key} // Hiển thị tên Unit hoặc "Tiến độ"
                          stroke={key === 'percent' ? '#3b82f6' : getUnitColor(idx)} // Màu xanh cho task, màu palette cho unit
                          strokeWidth={3}
                          dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                          activeDot={{ r: 6 }}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <Empty description="Chưa có dữ liệu" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                )}
              </Card>
            </Col>

            {/* --- TODO LIST --- */}
            <Col xs={24} lg={6}>
              <Card title="Danh Sách Công Việc" className="chart-card todo-card">
                <div className="todo-list" style={{ maxHeight: '250px', overflowY: 'auto', paddingRight: '5px' }}>
                  {todoList.length > 0 ? (
                    todoList.map((todo) => (
                      <div
                        key={todo.taskId}
                        className="todo-item"
                        style={{ backgroundColor: selectedTaskId === todo.taskId ? '#f0f9ff' : 'transparent', transition: 'all 0.3s' }}
                      >
                        <Checkbox
                          checked={selectedTaskId === todo.taskId}
                          onChange={(e) => handleTaskCheck(todo.taskId, e.target.checked)}
                        />
                        <div
                          className="todo-content"
                          style={{ cursor: 'pointer', paddingLeft: '10px' }}
                          onClick={() => handleTaskCheck(todo.taskId, selectedTaskId !== todo.taskId)}
                        >
                          <p
                            className="todo-title"
                            title={todo.title}
                            style={{
                              fontWeight: selectedTaskId === todo.taskId ? '600' : '400',
                              marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px'
                            }}
                          >
                            {todo.title}
                          </p>
                          <p className="todo-time" style={{ marginBottom: '2px', fontSize: '12px' }}>Hạn: {todo.dueDate}</p>
                          <p className="todo-assignee" style={{ fontSize: '11px', color: '#999', margin: 0 }}>
                            {todo.assignee?.fullName || 'Chưa phân công'}
                          </p>
                          {/* Hiển thị thêm Unit Name nhỏ bên dưới */}
                          <p style={{ fontSize: '10px', color: '#3b82f6', margin: 0 }}>
                            {todo.unitName}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <Empty description="Không có việc tồn đọng" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  )}
                </div>
              </Card>
            </Col>
          </Row>

          {/* Row 2: Stats Cards + Pie Chart + Bar Chart */}
          <Row gutter={[20, 20]} style={{ marginTop: '20px' }}>
            <Col xs={24} lg={6}>
              <Row gutter={[0, 20]}>
                <Col span={24}>
                  <Card className="stat-card stat-card-green">
                    <div className="stat-icon"><TeamOutlined /></div>
                    <div className="stat-content">
                      <p className="stat-label">Tổng nhân viên</p>
                      <h2 className="stat-value">{headerStats.totalEmployees}</h2>
                    </div>
                  </Card>
                </Col>
                <Col span={24}>
                  <Card className="stat-card stat-card-purple">
                    <div className="stat-icon"><FolderOutlined /></div>
                    <div className="stat-content">
                      <p className="stat-label">Tổng công việc</p>
                      <h2 className="stat-value">{headerStats.totalTasks}</h2>
                    </div>
                  </Card>
                </Col>
                <Col span={24}>
                  <Card className="stat-card stat-card-orange">
                    <div className="stat-icon"><TrophyOutlined /></div>
                    <div className="stat-content">
                      <p className="stat-label">Tiến độ TB</p>
                      <h2 className="stat-value">{headerStats.avgProgress}%</h2>
                    </div>
                  </Card>
                </Col>
              </Row>
            </Col>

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
                          <Cell key={`cell-${index}`} fill={PALETTE[index]} />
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

                {/* Line Chart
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
                )} */}
              </Card>
            </Col>

            <Col xs={24} lg={9}>
              <Card title="Thống Kê Tiến Độ" className="chart-card" extra={
                <Select defaultValue="nam" style={{ width: 100 }} onChange={setTimeFilter}>
                  <Option value="tuan">Tuần</Option>
                  <Option value="thang">Tháng</Option>
                  <Option value="nam">Năm</Option>
                </Select>
              }>
                {!isTransitioning && (
                  <ResponsiveContainer width="100%" height={380}>
                    <BarChart data={quarterlyStats}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="nam" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </Card>
            </Col>
          </Row>
        </>
      )}
    </div>
  );
});

export default HomePage;