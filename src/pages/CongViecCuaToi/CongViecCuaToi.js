import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Table, Tag, Button, Space, Select, Input, message, Row, Col } from "antd";
import { SearchOutlined, FilterOutlined, CloseOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { getProgressSummary } from "../../services/congviecService";
import {
  PRIORITY_OPTIONS,
  PRIORITY_COLORS,
  STATUS_OPTIONS,
  STATUS_COLORS
} from "../../constants/taskConstants";
import "./CongViecCuaToi.css";

// Helper
const formatDate = (value) => (value ? dayjs(value).format("DD/MM/YYYY") : "");

const CongViecCuaToiPage = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ searchText: '', status: null, priority: null });
  const [showFilterBar, setShowFilterBar] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 5,
    total: 0,
  });

  const normalizeTask = (item) => ({
    id: item.id,
    tenCongViec: item.tenCongViec,
    ngayBatDau: item.ngayBatDau || item.ngayGiao,
    ngayKetThuc: item.ngayKetThuc,
    trangThai: item.trangThai,
    doUuTien: item.doUuTien,
    thanhPham: item.thanhPham || [],
  });

  useEffect(() => {
    const fetchTasks = async () => {
      setLoading(true);
      const res = await getProgressSummary(filters);
      if (res.success) {
        setTasks(res.data.map(normalizeTask));
        setPagination(prev => ({ ...prev, total: res.data.length, current: 1 }));
      } else {
        message.error("Không thể tải danh sách công việc!");
      }
      setLoading(false);
    };
    fetchTasks();
  }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters({ searchText: '', status: null, priority: null });
  };

  const handleUpdate = (record) => {
    // navigate(`/my-tasks/${record.id}/update`); // Giữ lại nếu cần nút cập nhật riêng
  };

  const handleRowClick = (record) => {
    navigate(`/my-tasks/${record.id}`);
  };

  const handleTableChange = (paginationConfig) => {
    setPagination(prev => ({
      ...prev,
      current: paginationConfig.current,
      pageSize: paginationConfig.pageSize,
    }));
  };

  const columns = useMemo(() => [
    { title: "STT", key: "stt", width: 70, align: "center", render: (_, __, index) => (pagination.current - 1) * pagination.pageSize + index + 1 },
    { title: "Tên công việc", dataIndex: "tenCongViec", key: "tenCongViec" },
    { title: "Ngày bắt đầu", dataIndex: "ngayBatDau", key: "ngayBatDau", render: formatDate, align: 'center' },
    { title: "Ngày kết thúc", dataIndex: "ngayKetThuc", key: "ngayKetThuc", render: formatDate, align: 'center' },
    { title: "Trạng thái", dataIndex: "trangThai", key: "trangThai", render: (status) => <Tag color={STATUS_COLORS[status]}>{status}</Tag>, align: 'center' },
    { title: "Mức độ ưu tiên", dataIndex: "doUuTien", key: "doUuTien", render: (priority) => <Tag color={PRIORITY_COLORS[priority]}>{priority}</Tag>, align: 'center' },
    { title: "Thành phẩm", dataIndex: "thanhPham", key: "thanhPham", render: (files) => (files && files.length > 0) ? `${files.length} tệp` : "Chưa có", align: 'center' },
  ], [pagination]); // Loại bỏ cột "Hành động" trực tiếp từ đây để hàng có thể click. Nếu muốn giữ nút cập nhật riêng, cần điều chỉnh lại.

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 className="page-header-title" style={{ margin: 0 }}>Công việc của tôi</h2>
        <Button icon={showFilterBar ? <CloseOutlined /> : <FilterOutlined />} onClick={() => setShowFilterBar(!showFilterBar)}>
          {showFilterBar ? 'Ẩn bộ lọc' : 'Bộ lọc nâng cao'}
        </Button>
      </div>

      <div className="dashboard-card" style={{ marginBottom: 24, padding: '16px 24px' }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col flex="auto">
            <Input.Search
              placeholder="Tìm kiếm theo tên công việc..."
              value={filters.searchText}
              onChange={(e) => handleFilterChange('searchText', e.target.value)}
              allowClear
              size="large"
            />
          </Col>
        </Row>
        {showFilterBar && (
          <Row gutter={16} style={{ marginTop: 16 }}>
            <Col>
              <Select allowClear placeholder="Lọc theo trạng thái" value={filters.status} onChange={(value) => handleFilterChange('status', value)} style={{ width: 200 }}>
                {STATUS_OPTIONS.map(opt => <Select.Option key={opt} value={opt}>{opt}</Select.Option>)}
              </Select>
            </Col>
            <Col>
              <Select allowClear placeholder="Lọc theo mức độ ưu tiên" value={filters.priority} onChange={(value) => handleFilterChange('priority', value)} style={{ width: 200 }}>
                {PRIORITY_OPTIONS.map(opt => <Select.Option key={opt} value={opt}>{opt}</Select.Option>)}
              </Select>
            </Col>
            <Col><Button onClick={handleResetFilters}>Làm mới</Button></Col>
          </Row>
        )}
      </div>

      <div className="data-table-card">
        <Table
          size="small"
          className="fixed-height-table"
          tableLayout="fixed"
          scroll={{ x: '100%' }}
          columns={columns}
          dataSource={tasks}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            pageSizeOptions: ['5', '10', '20', '50'],
            showTotal: (total, range) => `${range[0]}-${range[1]} của ${total} công việc`,
            placement: 'bottomRight',
          }}
          onChange={handleTableChange}
          onRow={(record) => {
            return {
              onClick: () => handleRowClick(record),
              style: { cursor: 'pointer' }, // Thêm style cursor pointer
            };
          }}
        />
      </div>
    </div>
  );
};

export default CongViecCuaToiPage;
