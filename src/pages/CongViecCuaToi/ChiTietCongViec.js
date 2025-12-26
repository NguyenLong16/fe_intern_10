import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCongViecById } from '../../services/congviecService';
import dayjs from "dayjs";
import { Card, Descriptions, Tag, Button, Spin, Alert, Row, Col, Space } from 'antd'; // Import Ant Design components
import {
    PRIORITY_COLORS,
    STATUS_COLORS
} from "../../constants/taskConstants"; // Import colors
import '../TaskDetail.css'; // Import CSS file

// Helper
const formatDate = (value) => (value ? dayjs(value).format("DD/MM/YYYY") : "N/A");

const ChiTietCongViec = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchTaskDetail = async () => {
            try {
                const response = await getCongViecById(Number(id));
                if (response.success && response.data) {
                    setTask(response.data);
                } else {
                    setError('Không tìm thấy chi tiết công việc hoặc có lỗi xảy ra.');
                }
            } catch (err) {
                setError('Không thể tải chi tiết công việc.');
                console.error('Lỗi khi tải chi tiết công việc:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchTaskDetail();
    }, [id]);

    if (loading) {
        return (
            <div className="task-detail-container" style={{ textAlign: 'center', padding: '50px' }}>
                <Spin size="large" tip="Đang tải chi tiết công việc..." />
            </div>
        );
    }

    if (error) {
        return (
            <div className="task-detail-container">
                <Alert message="Lỗi" description={error} type="error" showIcon />
                <div style={{ marginTop: '20px', textAlign: 'center' }}>
                    <Button type="primary" onClick={() => navigate('/my-tasks')}>
                        Quay lại danh sách công việc
                    </Button>
                </div>
            </div>
        );
    }

    if (!task) {
        return (
            <div className="task-detail-container">
                <Alert message="Không tìm thấy" description="Không tìm thấy công việc này." type="warning" showIcon />
                <div style={{ marginTop: '20px', textAlign: 'center' }}>
                    <Button type="primary" onClick={() => navigate('/my-tasks')}>
                        Quay lại danh sách công việc
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="task-detail-container">
            <div className="task-detail-header">
                <h2 className="task-detail-title">{task.tenCongViec}</h2>
                <Space>
                    <Button type="default" onClick={() => navigate('/my-tasks')}>
                        Quay lại
                    </Button>
                    {/* Thêm nút chỉnh sửa nếu cần */}
                    {/* <Button type="primary" onClick={() => navigate(`/my-tasks/${task.id}/update`)}>
                        Chỉnh sửa
                    </Button> */}
                </Space>
            </div>

            <Card className="task-detail-section" title="Thông tin chung" bordered={false}>
                <Descriptions column={{ xxl: 2, xl: 2, lg: 2, md: 1, sm: 1, xs: 1 }} layout="vertical">
                    <Descriptions.Item label="Người giao">
                        <span className="task-detail-value">{task.nguoiGiao || 'N/A'}</span>
                    </Descriptions.Item>
                    <Descriptions.Item label="Ngày giao">
                        <span className="task-detail-value">{formatDate(task.ngayGiao)}</span>
                    </Descriptions.Item>
                    <Descriptions.Item label="Ngày bắt đầu">
                        <span className="task-detail-value">{formatDate(task.ngayBatDau)}</span>
                    </Descriptions.Item>
                    <Descriptions.Item label="Ngày kết thúc">
                        <span className="task-detail-value">{formatDate(task.ngayKetThuc)}</span>
                    </Descriptions.Item>
                    <Descriptions.Item label="Trạng thái">
                        <Tag color={STATUS_COLORS[task.trangThai]}>
                            {task.trangThai}
                        </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Mức độ ưu tiên">
                        <Tag color={PRIORITY_COLORS[task.doUuTien]}>
                            {task.doUuTien}
                        </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Người thực hiện">
                        <span className="task-detail-value">{task.nhanVien || 'N/A'}</span>
                    </Descriptions.Item>
                    <Descriptions.Item label="Tiến độ">
                        <span className="task-detail-value">{task.tienDo}%</span>
                    </Descriptions.Item>
                </Descriptions>
            </Card>

            {/* Thêm các phần khác nếu có, ví dụ: mô tả chi tiết, thành phẩm */}
            {task.description && (
                <Card className="task-detail-section" title="Mô tả chi tiết" bordered={false}>
                    <p className="task-detail-description">{task.description}</p>
                </Card>
            )}
        </div>
    );
};

export default ChiTietCongViec;
