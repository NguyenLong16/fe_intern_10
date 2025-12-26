import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Input, message, Card, Row, Col, Typography, Tag, Space, Spin } from 'antd';
import { SaveOutlined, RollbackOutlined, FileOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { getReportById, processReport } from '../../services/pheduyetService';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;

const PheDuyetBaoCaoForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [feedback, setFeedback] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [feedbackError, setFeedbackError] = useState(false);

    useEffect(() => {
        const fetchReport = async () => {
            setLoading(true);
            const result = await getReportById(Number(id));
            if (result.success && result.data) {
                setReport(result.data);
            } else {
                message.error('Không tìm thấy báo cáo để xem xét.');
                navigate('/approvals');
            }
            setLoading(false);
        };
        fetchReport();
    }, [id, navigate]);

    const handleAction = async (action) => {
        if (action === 'reject' && !feedback.trim()) {
            setFeedbackError(true);
            message.error('Vui lòng nhập lý do từ chối!');
            return;
        }
        
        setIsSubmitting(true);
        const result = await processReport(Number(id));
        if (result.success) {
            message.success(action === 'approve' ? 'Đã phê duyệt báo cáo thành công!' : 'Đã từ chối báo cáo.');
            navigate('/approvals');
        } else {
            message.error('Có lỗi xảy ra, vui lòng thử lại.');
        }
        setIsSubmitting(false);
    };
    
    if (loading) {
        return <Spin size="large" style={{ display: 'block', marginTop: '50px' }} />;
    }

    if (!report) {
        return null; // Or a message indicating report not found
    }

    return (
        <div style={{ padding: '24px' }}>
            <Card
                title={`Xem xét báo cáo: ${report.tenCongViec}`}
                bordered={false}
                extra={
                    <Button icon={<RollbackOutlined />} onClick={() => navigate('/approvals')} disabled={isSubmitting}>
                        Quay lại danh sách
                    </Button>
                }
            >
                <Row gutter={[24, 24]}>
                    <Col span={24}>
                        <Title level={5}>Thông tin báo cáo</Title>
                        <Paragraph><strong>Người nộp:</strong> <Tag color="blue">{report.nguoiNop}</Tag></Paragraph>
                        <Paragraph><strong>Ngày nộp:</strong> {dayjs(report.ngayNop).format('DD/MM/YYYY')}</Paragraph>
                        <Paragraph><strong>Mô tả của nhân viên:</strong></Paragraph>
                        <Paragraph ellipsis={{ rows: 3, expandable: true, symbol: 'xem thêm' }} style={{ whiteSpace: 'pre-wrap' }}>
                            {report.moTa}
                        </Paragraph>
                        <Paragraph>
                            <strong>File đính kèm:</strong>{' '}
                            {report.fileDinhKem ? (
                                <Button type="link" icon={<FileOutlined />} href={report.fileDinhKem.url} target="_blank">
                                    {report.fileDinhKem.name}
                                </Button>
                            ) : (
                                <Text type="secondary">Không có file</Text>
                            )}
                        </Paragraph>
                    </Col>
                    <Col span={24}>
                        <Title level={5}>Phản hồi của Quản lý</Title>
                        <Input.TextArea
                            rows={4}
                            placeholder="Nhập phản hồi hoặc lý do từ chối (bắt buộc nếu từ chối)"
                            value={feedback}
                            onChange={(e) => {
                                setFeedback(e.target.value);
                                if(e.target.value.trim()){
                                    setFeedbackError(false);
                                }
                            }}
                        />
                        {feedbackError && <Text type="danger">Vui lòng nhập lý do từ chối!</Text>}
                    </Col>
                </Row>
                <Space style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                        danger
                        icon={<CloseCircleOutlined />}
                        onClick={() => handleAction('reject')}
                        loading={isSubmitting}
                    >
                        Từ chối
                    </Button>
                    <Button
                        type="primary"
                        icon={<CheckCircleOutlined />}
                        onClick={() => handleAction('approve')}
                        loading={isSubmitting}
                    >
                        Phê duyệt
                    </Button>
                </Space>
            </Card>
        </div>
    );
};

export default PheDuyetBaoCaoForm;
