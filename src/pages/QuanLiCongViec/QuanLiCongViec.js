import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Table, Tag, Button, Space, Popconfirm, Row, Col, message, Input, Select } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, FilterOutlined, CloseOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { getProgressSummary, deleteCongViec } from "../../services/congviecService";
import {
  PRIORITY_OPTIONS,
  PRIORITY_COLORS,
  STATUS_OPTIONS,
  STATUS_COLORS
} from "../../constants/taskConstants";

const { Option } = Select;

// Helper functions
const formatDate = (value) => (value ? dayjs(value).format("DD/MM/YYYY") : "");
const priorityTag = (priority) => <Tag color={PRIORITY_COLORS[priority] || "default"}>{priority}</Tag>;
const statusTag = (status) => <Tag color={STATUS_COLORS[status] || "default"}>{status}</Tag>;
const wrapText = (value) => <span style={{ whiteSpace: "normal", wordBreak: "break-word" }}>{value || "-"}</span>;

const QuanLiCongViecPage = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ searchText: '', status: null, priority: null });
  const [showFilterBar, setShowFilterBar] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 5, total: 0 });

  const normalizeTask = (item) => ({
    id: item.id,
    title: item.tenCongViec,
    assigneeName: item.nhanVien,
    ngayGiaoViec: item.ngayBatDau || item.ngayGiao,
    ngayHoanThanh: item.ngayKetThuc,
    priority: item.doUuTien,
    status: item.trangThai,
    attachments: item.thanhPham || [],
  });

  // useEffect sẽ theo dõi sự thay đổi của `filters` và tự động gọi lại API.
  useEffect(() => {
    const fetchTasks = async () => {
      setLoading(true);
      const res = await getProgressSummary(filters);
      if (res.success) {
        const mapped = res.data.map(normalizeTask);
        setTasks(mapped);
        setPagination(prev => ({ ...prev, total: mapped.length, current: 1 })); // Reset về trang 1 khi có filter mới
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

  const handleAdd = () => navigate('/dashboard/new');
  const handleEdit = (record) => navigate(`/dashboard/${record.id}/edit`);
  const handleRowClick = (record) => {
    navigate(`/dashboard/${record.id}`);
  };

  const handleDelete = async (id) => {
    const result = await deleteCongViec(id);
    if (result.success) {
      message.success("Xóa công việc thành công!");
      // Trigger a re-fetch by slightly changing the filters state if it's empty,
      // or more simply, just refetch everything.
      // For simplicity, we just refetch with current filters, which should be fine.
      setFilters(prev => ({ ...prev }));
    }
  };

  const exportToCSV = () => {
    const headers = ["STT", "Tên công việc", "Người được giao", "Ngày bắt đầu", "Ngày kết thúc", "Trạng thái", "Mức độ ưu tiên"];
    const rows = tasks.map((task, index) => [
      (pagination.current - 1) * pagination.pageSize + index + 1,
      task.title,
      task.assigneeName || "-",
      formatDate(task.ngayGiaoViec),
      formatDate(task.ngayHoanThanh),
      task.status,
      task.priority,
    ]);
    const csvContent = [headers, ...rows].map(row => row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.setAttribute("href", URL.createObjectURL(blob));
    link.setAttribute("download", `danh_sach_cong_viec.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success("Đã xuất file CSV thành công!");
  };

  const handleTableChange = (paginationConfig) => {
    setPagination(prev => ({ ...prev, current: paginationConfig.current, pageSize: paginationConfig.pageSize }));
  };

  const columns = useMemo(() => [
    { title: "STT", key: "stt", width: 70, align: "center", render: (_, __, index) => (pagination.current - 1) * pagination.pageSize + index + 1 },
    { title: "Tên công việc", dataIndex: "title", key: "title", render: wrapText },
    { title: "Người được giao", dataIndex: "assigneeName", key: "assigneeName", render: wrapText, align: 'center' },
    { title: "Ngày giao việc", dataIndex: "ngayGiaoViec", key: "ngayGiaoViec", render: formatDate, align: 'center' },
    { title: "Ngày hoàn thành", dataIndex: "ngayHoanThanh", key: "ngayHoanThanh", render: formatDate, align: 'center' },
    { title: "Mức độ ưu tiên", dataIndex: "priority", key: "priority", render: priorityTag, align: 'center' },
    { title: "Trạng thái", dataIndex: "status", key: "status", render: statusTag, align: 'center' },
    { title: "Thành phẩm", dataIndex: "attachments", key: "attachments", render: (files) => (!files || files.length === 0) ? <span style={{ color: "#999" }}>Chưa có</span> : `${files.length} tệp`, align: 'center' },
    {
      title: "Hành động", key: "action", align: "center", width: 150, render: (_, record) => (
        <Space size="small">
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>Sửa</Button>
          <Popconfirm title="Xác nhận xóa" description="Bạn có chắc muốn xóa công việc này?" onConfirm={() => handleDelete(record.id)} okText="Xóa" cancelText="Hủy" okType="danger">
            <Button type="link" danger icon={<DeleteOutlined />}>Xóa</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ], [pagination]);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 className="page-header-title" style={{ margin: 0 }}>Quản lý công việc test</h2>
        <Space>
          <Button onClick={exportToCSV}>Xuất CSV</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>Thêm công việc</Button>
        </Space>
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
          <Col>
            <Button icon={<FilterOutlined />} onClick={() => setShowFilterBar(!showFilterBar)}>
              {showFilterBar ? 'Ẩn bộ lọc' : 'Bộ lọc nâng cao'}
            </Button>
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
            <Col>
              <Button onClick={handleResetFilters}>Làm mới</Button>
            </Col>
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
            ...pagination,
            showSizeChanger: true,
            pageSizeOptions: ['5', '10', '20', '50'],
            showTotal: (total, range) => `${range[0]}-${range[1]} của ${total} công việc`,
            placement: 'bottomRight',
          }}
          onChange={handleTableChange}
          onRow={(record) => {
            return {
              onClick: (event) => {
                // Prevent row click from triggering if an action button was clicked
                // This checks if the click target or its parent is a button or other interactive element
                if (event.target.tagName !== 'BUTTON' && !event.target.closest('button')) {
                  handleRowClick(record);
                }
              },
              style: { cursor: 'pointer' },
            };
          }}
        />
      </div>
    </div>
  );
};

export default QuanLiCongViecPage;
