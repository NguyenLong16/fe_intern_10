import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Table, Button, Input, Progress, message, Row, Col, Space } from "antd";
import { EyeOutlined, SearchOutlined } from "@ant-design/icons";
import { getReports } from "../../services/pheduyetService"; // Import the new service
import "./PheDuyetBaoCao.css";

const PheDuyetBaoCaoPage = () => {
  const navigate = useNavigate();
  const [allReports, setAllReports] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 5,
    total: 0,
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    const result = await getReports();
    if (result.success) {
      setAllReports(result.data);
      setFilteredData(result.data); // Initially, filtered data is all data
      setPagination(prev => ({ ...prev, total: result.data.length }));
    } else {
      message.error("Không thể tải danh sách báo cáo.");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = useCallback((text) => {
    setSearchText(text);
    // Reset về trang 1 khi tìm kiếm mới
    setPagination(prev => ({ ...prev, current: 1 })); 
    if (!text) {
      setFilteredData(allReports);
      setPagination(prev => ({ ...prev, total: allReports.length }));
      return;
    }
    const lowercasedValue = text.toLowerCase();
    const data = allReports.filter(item =>
      item.tenCongViec.toLowerCase().includes(lowercasedValue) ||
      item.nguoiNop.toLowerCase().includes(lowercasedValue)
    );
    setFilteredData(data);
    setPagination(prev => ({ ...prev, total: data.length }));
  }, [allReports]);

  const handleReview = (record) => {
    navigate(`/approvals/${record.id}/review`);
  };

  const handleTableChange = (paginationConfig) => {
    setPagination(prev => ({
      ...prev,
      current: paginationConfig.current,
      pageSize: paginationConfig.pageSize,
    }));
  };

  const columns = [
    {
      title: "STT",
      key: "stt",
      render: (text, record, index) => (pagination.current - 1) * pagination.pageSize + index + 1,
      width: 70,
      align: "center",
    },
    { title: "Tên công việc", dataIndex: "tenCongViec", key: "tenCongViec" },
    { title: "Người nộp", dataIndex: "nguoiNop", key: "nguoiNop", align: "center" },
    { title: "Ngày nộp", dataIndex: "ngayNop", key: "ngayNop", align: "center" },
    { title: "Tiến độ", dataIndex: "tienDo", key: "tienDo", width: 200, render: (tienDo) => <Progress percent={tienDo} size="small" /> },
    { title: "Hành động", key: "action", width: 150, align: "center", render: (_, record) => <Button icon={<EyeOutlined />} onClick={() => handleReview(record)}>Xem xét</Button> },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 className="page-header-title" style={{ margin: 0 }}>Phê duyệt báo cáo</h2>
      </div>

      <div className="dashboard-card" style={{ marginBottom: 24, padding: '16px 24px' }}>
          <Input.Search
            placeholder="Tìm theo tên công việc hoặc người nộp..."
            value={searchText}
            onChange={(e) => handleSearch(e.target.value)}
            onSearch={handleSearch}
            allowClear
            size="large"
          />
      </div>

      <div className="data-table-card">
        <h3 className="pheduyetbaocao-card-title">Danh sách Báo cáo chờ phê duyệt</h3>
        <Table
          size="small"
          tableLayout="fixed"
          scroll={{ x: '100%' }}
          className="pheduyetbaocao-table fixed-height-table"
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            pageSizeOptions: ['5', '10', '20', '50'],
            showTotal: (total, range) => `${range[0]}-${range[1]} của ${total} báo cáo`,
            placement: 'bottomRight',
          }}
          onChange={handleTableChange}
        />
      </div>
    </div>
  );
};

export default PheDuyetBaoCaoPage;
