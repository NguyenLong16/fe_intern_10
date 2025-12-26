import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Table, Tag, Input, Button, Space, Modal, Select, message, Row, Col } from "antd";
import { useNavigate } from "react-router-dom";
import { EditOutlined, DeleteOutlined, FilterOutlined, CloseOutlined, PlusOutlined } from "@ant-design/icons";
import {
  getAllNhanVien,
  deleteNhanVien,
} from "../../services/nhanvienService";

const { Option } = Select;

const COLORS = ["magenta", "red", "volcano", "orange", "gold", "lime", "green", "cyan", "blue", "geekblue", "purple"];

const getColorFromText = (text = "") => {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COLORS[Math.abs(hash) % COLORS.length];
};

/**
 * DEFINITION COLUMNS
 */
const columns = (handleEdit, handleDelete) => [
  {
    title: "STT",
    key: "stt",
    render: (text, record, index) => index + 1,
    width: 60,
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
      <Tag color={getColorFromText(unitName || "")}>
        {unitName || "Chưa phân loại"}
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

const NhanVienPage = () => {
  const navigate = useNavigate();

  // Dữ liệu gốc từ API
  const [originalData, setOriginalData] = useState([]);
  // Dữ liệu hiển thị (đã qua lọc/tìm kiếm)
  const [displayData, setDisplayData] = useState([]);

  const [loading, setLoading] = useState(false);

  // State UI
  const [showFilterBar, setShowFilterBar] = useState(false);

  // State Tìm kiếm
  const [tempSearchText, setTempSearchText] = useState(""); // Text đang gõ
  const [searchText, setSearchText] = useState(""); // Text đã Enter để tìm

  // State Bộ lọc
  const [advancedFilters, setAdvancedFilters] = useState({
    unitName: null,  // Lọc theo tên phòng ban
    position: null, //lọc theo chức vụ
    isActive: null,  // Lọc theo trạng thái (true/false)
  });

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  // 1. Fetch dữ liệu gốc từ API
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // Gọi API lấy tất cả nhân viên
      const result = await getAllNhanVien();
      if (result.success) {
        // Xử lý dữ liệu trả về (hỗ trợ cả mảng trực tiếp hoặc object có items)
        const rawData = Array.isArray(result.data) ? result.data : (result.data?.items || []);
        setOriginalData(rawData);
      } else {
        message.error('Không thể tải dữ liệu nhân viên!');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. Initial Load
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // 3. Logic Lọc & Tìm kiếm (Client-side Filtering)
  // Mỗi khi originalData, searchText, hoặc advancedFilters thay đổi -> Tính toán lại displayData
  useEffect(() => {
    let result = [...originalData];

    // A. Lọc theo tên (Search Text)
    if (searchText) {
      const lowerSearch = searchText.toLowerCase();
      result = result.filter(item =>
        (item.fullName && item.fullName.toLowerCase().includes(lowerSearch)) ||
        (item.email && item.email.toLowerCase().includes(lowerSearch))
      );
    }

    // B. Lọc theo Phòng ban (unitName)
    if (advancedFilters.unitName) {
      result = result.filter(item => item.unitName === advancedFilters.unitName);
    }

    if (advancedFilters.position) {
      result = result.filter(item => item.position === advancedFilters.position);
    }

    // C. Lọc theo Trạng thái (isActive)
    if (advancedFilters.isActive !== null) {
      // advancedFilters.isActive sẽ là chuỗi "true"/"false" từ Select, cần so sánh đúng kiểu
      const filterValue = advancedFilters.isActive === "true";
      result = result.filter(item => item.isActive === filterValue);
    }

    setDisplayData(result);
    setPagination(prev => ({ ...prev, total: result.length, current: 1 })); // Reset về trang 1 khi lọc
  }, [originalData, searchText, advancedFilters]);


  // --- Tạo danh sách Phòng ban động (Unique UnitNames) ---
  // Giúp bộ lọc luôn có đúng các phòng ban đang có trong dữ liệu
  const uniqueUnits = useMemo(() => {
    const units = originalData.map(item => item.unitName).filter(Boolean);
    return [...new Set(units)]; // Loại bỏ trùng lặp
  }, [originalData]);

  const uiniquePositoin = useMemo(() => {
    const positions = originalData.map(item => item.position).filter(Boolean);
    return [...new Set(positions)]; // Loại bỏ trùng lặp
  }, [originalData]);


  // --- Handlers ---

  const handleSearch = (value) => {
    setSearchText(value); // Trigger useEffect lọc lại dữ liệu
  };

  const handleAdvancedFilterChange = (key, value) => {
    setAdvancedFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setAdvancedFilters({ unitName: null, position: null, isActive: null });
    setSearchText("");
    setTempSearchText("");
  };

  const handleTableChange = (paginationConfig) => {
    setPagination(prev => ({
      ...prev,
      current: paginationConfig.current,
      pageSize: paginationConfig.pageSize,
    }));
  };

  const handleAdd = () => navigate('/nhanvien/new');

  const handleEdit = (record) => {
    // Lấy ID chính xác (userId hoặc id)
    const id = record.userId;
    navigate(`/nhanvien/edit/${id}`);
  };

  const handleDelete = (record) => {
    const id = record.userId || record.id;
    Modal.confirm({
      title: "Xác nhận xóa",
      content: `Bạn có chắc chắn muốn xóa nhân viên ${record.fullName}?`,
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      async onOk() {
        const result = await deleteNhanVien(id);
        if (result.success) {
          message.success("Xóa nhân viên thành công!");
          fetchData(); // Reload lại dữ liệu gốc
        } else {
          message.error(result.error || "Xóa thất bại");
        }
      },
    });
  };

  return (
    <div style={{ padding: "24px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h2 className="page-header-title" style={{ margin: 0, fontSize: '24px', fontWeight: 600 }}>Quản lý nhân viên</h2>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} size="large" onClick={handleAdd}>
            Thêm nhân viên
          </Button>
        </Space>
      </div>

      {/* Search and Filter Bar */}
      <div className="dashboard-card" style={{ marginBottom: "20px", padding: '20px', background: '#fff', borderRadius: '8px' }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col xs={24} md={16} lg={18}>
            <Input.Search
              placeholder="Tìm kiếm theo tên hoặc email..."
              allowClear
              size="large"
              value={tempSearchText} // Bind vào state tạm
              onChange={(e) => {
                const value = e.target.value;
                setTempSearchText(value);
                // Nếu xóa hết text -> Tự động kích hoạt tìm kiếm rỗng để reset
                if (value === "") {
                  handleSearch("");
                }
              }}
              onSearch={handleSearch} // Chỉ lọc khi nhấn Enter hoặc icon Search
              enterButton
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
          <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #f0f0f0' }}>
            <Space wrap>
              {/* Lọc theo Phòng ban (Động) */}
              <Select
                allowClear
                placeholder="Lọc theo phòng ban"
                value={advancedFilters.unitName}
                onChange={(value) => handleAdvancedFilterChange('unitName', value)}
                style={{ width: 200 }}
              >
                {uniqueUnits.map(unit => (
                  <Option key={unit} value={unit}>{unit}</Option>
                ))}
              </Select>

              <Select
                allowClear
                placeholder="Lọc theo chức vụ"
                value={advancedFilters.position}
                onChange={(value) => handleAdvancedFilterChange('position', value)}
                style={{ width: 200 }}
              >
                {uiniquePositoin.map(unit => (
                  <Option key={unit} value={unit}>{unit}</Option>
                ))}
              </Select>

              {/* Lọc theo Trạng thái */}
              <Select
                allowClear
                placeholder="Lọc theo trạng thái"
                value={advancedFilters.isActive}
                onChange={(value) => handleAdvancedFilterChange('isActive', value)}
                style={{ width: 200 }}
              >
                <Option value="true">Đang làm việc</Option>
                <Option value="false">Nghỉ việc</Option>
              </Select>

              <Button onClick={handleResetFilters}>Làm mới</Button>
            </Space>
          </div>
        )}
      </div>

      {/* Table Section */}
      <div className="data-table-card" style={{ background: '#fff', padding: '20px', borderRadius: '8px' }}>
        <Table
          size="middle"
          tableLayout="fixed"
          scroll={{ x: 1000 }}
          columns={columns(handleEdit, handleDelete)}
          dataSource={displayData}
          rowKey={(record) => record.userId || record.id} // Ưu tiên userId
          loading={loading}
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