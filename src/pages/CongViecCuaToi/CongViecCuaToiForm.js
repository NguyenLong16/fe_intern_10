import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Form, Select, Input, Button, Upload, message, Card } from 'antd';
import { SaveOutlined, RollbackOutlined, UploadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getCongViecById, updateCongViec } from '../../services/congviecService';

const { Option } = Select;
const STATUS_OPTIONS = ["Chưa bắt đầu", "Đang thực hiện", "Chưa hoàn thành", "Hoàn thành", "Chậm tiến độ"];

const CongViecCuaToiForm = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const { id } = useParams();

    const [loading, setLoading] = useState(true);
    const [fileList, setFileList] = useState([]);
    const [taskName, setTaskName] = useState('');

    useEffect(() => {
        const fetchTask = async () => {
            setLoading(true);
            const result = await getCongViecById(Number(id));
            if (result.success && result.data) {
                const task = result.data;
                setTaskName(task.tenCongViec);
                form.setFieldsValue({
                    trangThai: task.trangThai,
                    ghiChu: task.ghiChu || '',
                });
                setFileList(task.thanhPham || []);
            } else {
                message.error('Không tìm thấy công việc để cập nhật.');
                navigate('/my-tasks');
            }
            setLoading(false);
        };
        fetchTask();
    }, [id, form, navigate]);

    const handleSubmit = async (values) => {
        setLoading(true);
        try {
            const updatedData = {
                ...values,
                thanhPham: fileList,
            };
            const result = await updateCongViec(Number(id), updatedData);
            if (result.success) {
                message.success('Cập nhật tiến độ công việc thành công!');
                navigate('/my-tasks');
            } else {
                message.error(result.error || 'Có lỗi xảy ra khi cập nhật.');
            }
        } catch (error) {
            message.error('Có lỗi xảy ra khi cập nhật.');
        } finally {
            setLoading(false);
        }
    };
    
    const uploadProps = {
        fileList,
        beforeUpload: () => false,
        onChange: ({ fileList: newList }) => setFileList(newList),
    };

    return (
        <div style={{ padding: '24px' }}>
            <Card
                title={`Cập nhật tiến độ: ${taskName}`}
                bordered={false}
                extra={
                    <Button icon={<RollbackOutlined />} onClick={() => navigate('/my-tasks')} disabled={loading}>
                        Quay lại
                    </Button>
                }
            >
                <Form form={form} layout="vertical" onFinish={handleSubmit} disabled={loading}>
                    <Form.Item
                        name="trangThai"
                        label="Trạng thái công việc"
                        rules={[{ required: true, message: "Vui lòng chọn trạng thái!" }]}
                    >
                        <Select placeholder="Chọn trạng thái hiện tại của công việc">
                            {STATUS_OPTIONS.map(opt => <Option key={opt} value={opt}>{opt}</Option>)}
                        </Select>
                    </Form.Item>
                    
                    <Form.Item name="ghiChu" label="Ghi chú / Báo cáo">
                        <Input.TextArea rows={4} placeholder="Nhập ghi chú, báo cáo tiến độ hoặc các vấn đề gặp phải" />
                    </Form.Item>

                    <Form.Item label="Tệp thành phẩm (nếu có)">
                        <Upload {...uploadProps}>
                            <Button icon={<UploadOutlined />}>Chọn hoặc kéo tệp vào đây</Button>
                        </Upload>
                    </Form.Item>
                    
                    <Form.Item style={{ marginTop: '24px', textAlign: 'right' }}>
                        <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />} size="large">
                            Lưu cập nhật
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};

export default CongViecCuaToiForm;
