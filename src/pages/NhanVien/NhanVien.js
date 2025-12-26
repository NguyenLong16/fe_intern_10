import React, { useState, useEffect, useCallback } from "react";
import { Table, Tag, Input, Button, Space, Modal, Form, Select, message, Row, Col } from "antd";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import { EditOutlined, DeleteOutlined, SearchOutlined, FilterOutlined, CloseOutlined } from "@ant-design/icons";
import {
  getAllNhanVien,
  deleteNhanVien,
} from "../../services/nhanvienService";

const { Option } = Select;

const COLORS = [
  "magenta",
  "red",
  "volcano",
  "orange",
  "gold",
  "lime",
  "green",
  "cyan",
  "blue",
  "geekblue",
  "purple",
];

const getColorFromText = (text = "") => {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COLORS[Math.abs(hash) % COLORS.length];
};


/**
 * ============================================================================
 * TABLE COLUMNS DEFINITION
 * ============================================================================
 */
const columns = (handleEdit, handleDelete) => [
  {
    title: "STT",
    key: "stt",
    render: (text, record, index) => index + 1,
    width: 70,
    align: "center",
  },
  {
    title: "Tên nhân viên",
    dataIndex: "fullName",
    key: "fullName",
  },
  {
    title: "Email",
    dataIndex: "email",
    key: "email",
  },
  {
    title: "Phòng ban",
    dataIndex: "unitName",
    key: "unitName",
    align: "center",
    render: (unitName) => (
      <Tag color={getColorFromText(unitName)}>
        {unitName || "—"}
      </Tag>
    ),
  },

  {
    title: "Chức vụ",
    dataIndex: "position",
    key: "position",
    align: "center",
  },
  {
    title: "Số điện thoại",
    dataIndex: "phoneNumber",
    key: "phoneNumber",
    align: "center",
  },
  {
    title: "Trạng thái",
    dataIndex: "isActive",
    key: "isActive",
    align: "center",
    render: (isActive) => {
      const color = isActive ? "green" : "red";
      const text = isActive ? "Đang làm việc" : "Nghỉ việc";
      return <Tag color={color}>{text}</Tag>;
    },
  },

  {
    title: "Hành động",
    key: "action",
    align: "center",
    width: 150,
    render: (_, record) => (
      <Space size="middle">
        <Button
          type="link"
          icon={<EditOutlined />}
          onClick={() => handleEdit(record)}
        >
          Sửa
        </Button>
        <Button
          type="link"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDelete(record)}
        >
          Xóa
        </Button>
      </Space>
    ),
  },
];


/**
 * ============================================================================
 * COMPONENT: NhanVienPage
 * ============================================================================
 */
const NhanVienPage = () => {
  const navigate = useNavigate(); // Initialize navigate
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showFilterBar, setShowFilterBar] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [advancedFilters, setAdvancedFilters] = useState({
    phongBan: null,
    trangThai: null,
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 5,
    total: 0,
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    // Combine search text with advanced filters for the API call
    const result = await getAllNhanVien(searchText);
    if (result.success) {
      let filteredData = result.data;

      // Client-side filtering for advanced filters after getting search results
      if (advancedFilters.phongBan) {
        filteredData = filteredData.filter(item => item.phongBan === advancedFilters.phongBan);
      }
      if (advancedFilters.trangThai) {
        filteredData = filteredData.filter(item => item.trangThai === advancedFilters.trangThai);
      }

      setData(filteredData);
      setPagination(prev => ({ ...prev, total: filteredData.length }));
    } else {
      message.error('Không thể tải dữ liệu nhân viên!');
    }
    setLoading(false);
  }, [searchText, advancedFilters]);

  // Fetch data on component mount and when filters change
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAdvancedFilterChange = (key, value) => {
    setAdvancedFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleResetAdvancedFilters = () => {
    setAdvancedFilters({ phongBan: null, trangThai: null });
    // Keep search text as is, only reset advanced filters
  };

  const handleTableChange = (paginationConfig) => {
    setPagination(prev => ({
      ...prev,
      current: paginationConfig.current,
      pageSize: paginationConfig.pageSize,
    }));
  };

  const handleAdd = () => {
    navigate('/nhanvien/new');
  };

  const handleEdit = (record) => {
    navigate(`/nhanvien/${record.id}/edit`);
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: "Xác nhận xóa",
      content: `Bạn có chắc chắn muốn xóa nhân viên ${record.tenNhanVien}?`,
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      async onOk() {
        const result = await deleteNhanVien(record.id);
        if (result.success) {
          fetchData();
          message.success("Xóa nhân viên thành công!");
        }
      },
    });
  };

  return (
    <div style={{ padding: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h2 className="page-header-title" style={{ margin: 0 }}>Quản lý nhân viên</h2>
        <Space>
          <Button type="primary" size="large" onClick={handleAdd}>
            Thêm nhân viên
          </Button>
        </Space>
      </div>

      {/* Search and Filter Section */}
      <div className="dashboard-card" style={{ marginBottom: "20px", padding: '16px 24px' }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col xs={24} sm={24} md={16} lg={18}>
            <Input.Search
              placeholder="Tìm kiếm nhân viên theo tên..."
              allowClear
              size="large"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onSearch={fetchData}
              style={{ width: '100%' }}
            />
          </Col>
          <Col>
            <Button
              icon={showFilterBar ? <CloseOutlined /> : <FilterOutlined />}
              onClick={() => setShowFilterBar(!showFilterBar)}
            >
              {showFilterBar ? 'Ẩn bộ lọc' : 'Bộ lọc nâng cao'}
            </Button>
          </Col>
        </Row>
        {showFilterBar && (
          <div style={{ marginTop: '16px' }}>
            <Space wrap>
              <Select
                allowClear
                placeholder="Lọc theo phòng ban"
                value={advancedFilters.phongBan}
                onChange={(value) => handleAdvancedFilterChange('phongBan', value)}
                style={{ width: 200 }}
              >
                <Option value="IT">IT</Option>
                <Option value="Marketing">Marketing</Option>
                <Option value="HR">HR</Option>
                <Option value="Sales">Sales</Option>
                <Option value="Finance">Finance</Option>
              </Select>

              <Select
                allowClear
                placeholder="Lọc theo trạng thái"
                value={advancedFilters.trangThai}
                onChange={(value) => handleAdvancedFilterChange('trangThai', value)}
                style={{ width: 200 }}
              >
                <Option value="Đang làm việc">Đang làm việc</Option>
                <Option value="Nghỉ việc">Nghỉ việc</Option>
              </Select>

              <Button onClick={handleResetAdvancedFilters}>Làm mới</Button>
            </Space>
          </div>
        )}
      </div>

      {/* Table Section */}
      <div className="data-table-card">
        <Table
          size="small"
          tableLayout="fixed"
          scroll={{ x: '100%' }}
          columns={columns(handleEdit, handleDelete)}
          dataSource={data}
          rowKey="id"
          loading={loading}
          className="nhanvien-table fixed-height-table"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            pageSizeOptions: ['5', '10', '20', '50'],
            showTotal: (total, range) => `${range[0]}-${range[1]} của ${total} nhân viên`,
            placement: 'bottomRight',
          }}
          onChange={handleTableChange}
        />
      </div>
    </div>
  );
};

export default NhanVienPage;
