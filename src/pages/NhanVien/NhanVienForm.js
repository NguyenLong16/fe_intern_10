import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Form, Input, Select, Button, message, Card, Row, Col } from 'antd';
import { SaveOutlined, RollbackOutlined } from '@ant-design/icons';
import {
  getNhanVienById,
  createNhanVien,
  updateNhanVien,
} from '../../services/nhanvienService';

const { Option } = Select;

const NhanVienForm = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { id } = useParams(); // Get ID from URL for editing
  const [loading, setLoading] = useState(false);
  const isEditMode = !!id;

  useEffect(() => {
    if (isEditMode) {
      const fetchNhanVien = async () => {
        setLoading(true);
        // ID từ URL là string, cần chuyển sang number nếu ID trong mock data là number
        const result = await getNhanVienById(Number(id));
        if (result.success && result.data) {
          form.setFieldsValue(result.data);
        } else {
          message.error('Không tìm thấy nhân viên để chỉnh sửa.');
          navigate('/nhanvien');
        }
        setLoading(false);
      };
      fetchNhanVien();
    }
  }, [id, isEditMode, form, navigate]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      let result;
      if (isEditMode) {
        result = await updateNhanVien(Number(id), values);
      } else {
        result = await createNhanVien(values);
      }

      if (result.success) {
        message.success(isEditMode ? 'Cập nhật nhân viên thành công!' : 'Thêm nhân viên thành công!');
        navigate('/nhanvien');
      } else {
        message.error(result.error || 'Đã có lỗi xảy ra.');
      }
    } catch (error) {
      message.error('Đã có lỗi xảy ra.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '24px' }}>
        <Card
            title={isEditMode ? 'Chỉnh sửa thông tin nhân viên' : 'Thêm nhân viên mới'}
            bordered={false}
            extra={
                <Button 
                    icon={<RollbackOutlined />} 
                    onClick={() => navigate('/nhanvien')} 
                    disabled={loading}
                >
                    Quay lại danh sách
                </Button>
            }
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                disabled={loading}
            >
                <Row gutter={24}>
                    <Col span={12}>
                        <Form.Item
                            name="tenNhanVien"
                            label="Tên nhân viên"
                            rules={[{ required: true, message: 'Vui lòng nhập tên nhân viên!' }]}
                        >
                            <Input placeholder="Nhập tên nhân viên" />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="email"
                            label="Email"
                            rules={[
                            { required: true, message: 'Vui lòng nhập email!' },
                            { type: 'email', message: 'Email không hợp lệ!' },
                            ]}
                        >
                            <Input placeholder="Nhập email" />
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={24}>
                    <Col span={12}>
                        <Form.Item
                            name="phongBan"
                            label="Phòng ban"
                            rules={[{ required: true, message: 'Vui lòng chọn phòng ban!' }]}
                        >
                            <Select placeholder="Chọn phòng ban">
                                <Option value="IT">IT</Option>
                                <Option value="Marketing">Marketing</Option>
                                <Option value="HR">HR</Option>
                                <Option value="Sales">Sales</Option>
                                <Option value="Finance">Finance</Option>
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="chucVu"
                            label="Chức vụ"
                            rules={[{ required: true, message: 'Vui lòng nhập chức vụ!' }]}
                        >
                            <Input placeholder="Nhập chức vụ" />
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={24}>
                    <Col span={12}>
                        <Form.Item
                            name="soDienThoai"
                            label="Số điện thoại"
                            rules={[
                            { required: true, message: 'Vui lòng nhập số điện thoại!' },
                            { pattern: /^[0-9]{10}$/, message: 'Số điện thoại phải có 10 chữ số!' },
                            ]}
                        >
                            <Input placeholder="Nhập số điện thoại" />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="trangThai"
                            label="Trạng thái"
                            rules={[{ required: true, message: 'Vui lòng chọn trạng thái!' }]}
                        >
                            <Select placeholder="Chọn trạng thái">
                                <Option value="Đang làm việc">Đang làm việc</Option>
                                <Option value="Nghỉ việc">Nghỉ việc</Option>
                            </Select>
                        </Form.Item>
                    </Col>
                </Row>

                <Form.Item style={{ marginTop: '24px', textAlign: 'right' }}>
                    <Button 
                        type="primary" 
                        htmlType="submit" 
                        loading={loading}
                        icon={<SaveOutlined />}
                        size="large"
                    >
                        {isEditMode ? 'Lưu thay đổi' : 'Lưu nhân viên'}
                    </Button>
                </Form.Item>
            </Form>
        </Card>
    </div>
  );
};

export default NhanVienForm;
