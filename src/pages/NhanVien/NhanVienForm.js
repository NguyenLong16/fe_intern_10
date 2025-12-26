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

    // Lấy ID từ URL: /nhanvien/edit/:id
    const { id } = useParams();
    const [loading, setLoading] = useState(false);

    // Xác định chế độ: Nếu có ID thì là Edit
    const isEditMode = !!id;

    useEffect(() => {
        // CHỈ CHẠY KHI Ở CHẾ ĐỘ EDIT
        if (isEditMode) {
            // 1. Kiểm tra ID có hợp lệ không trước khi gọi API
            // Nếu id là "NaN", "undefined" hoặc chuỗi không phải số -> Chặn ngay
            const numericId = Number(id);

            if (isNaN(numericId)) {
                message.error("ID nhân viên không hợp lệ!");
                navigate('/nhanvien'); // Quay về danh sách ngay
                return;
            }

            const fetchNhanVien = async () => {
                setLoading(true);
                try {
                    // Gọi API với ID đã được ép kiểu số an toàn
                    const result = await getNhanVienById(numericId);
                    const data = result.data
                    if (result.success && result.data) {
                        form.setFieldsValue({
                            tenNhanVien: data.fullName,

                            email: data.email,

                            phongBan: data.unitName,

                            // Map position -> chucVu
                            chucVu: data.position,

                            soDienThoai: data.phoneNumber,

                            // Map isActive (true/false) -> Select value (Đang làm việc/Nghỉ việc)
                            trangThai: data.isActive ? "Đang làm việc" : "Nghỉ việc"
                        });
                    } else {
                        message.error('Không tìm thấy dữ liệu nhân viên.');
                        // navigate('/nhanvien'); // Có thể quay về hoặc giữ nguyên để debug
                    }
                } catch (error) {
                    console.error(error);
                } finally {
                    setLoading(false);
                }
            };

            fetchNhanVien();
        }
    }, [id, isEditMode, form, navigate]);

    const handleSubmit = async (values) => {
        setLoading(true);
        try {
            // --- BƯỚC QUAN TRỌNG: MAP DỮ LIỆU FORM (VIỆT) SANG API (ANH) ---
            const submitData = {
                userId: Number(id), // Nếu đang sửa, gửi kèm ID

                // Map tên trường Form -> Tên trường API
                fullName: values.tenNhanVien,
                email: values.email, // Giống nhau nên giữ nguyên
                phoneNumber: values.soDienThoai,
                position: values.chucVu,
                unitId: values.unitId,

                // Xử lý logic trạng thái
                isActive: values.trangThai === "Đang làm việc",

                // Các trường mặc định khác nếu cần
                isDeleted: false
            };

            console.log("🚀 Dữ liệu gửi đi:", submitData); // Log để kiểm tra

            let result;
            if (isEditMode) {
                result = await updateNhanVien(Number(id), submitData);
            } else {
                result = await createNhanVien(submitData);
            }

            if (result.success) {
                message.success(isEditMode ? 'Cập nhật thành công!' : 'Thêm mới thành công!');
                navigate('/nhanvien');
            } else {
                message.error(result.error || 'Có lỗi xảy ra từ Server.');
            }
        } catch (error) {
            console.error(error);
            message.error('Lỗi hệ thống.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '24px' }}>
            <Card
                title={isEditMode ? `Chỉnh sửa nhân viên (ID: ${id})` : 'Thêm nhân viên mới'}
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
                                name="phongBan" // Đảm bảo trường này khớp với dữ liệu BE trả về
                                label="Phòng ban"
                                rules={[{ required: true, message: 'Vui lòng chọn phòng ban!' }]}
                            >
                                <Select placeholder="Chọn phòng ban">
                                    {/* Sửa chộ đó call thêm api all phòng ban */}
                                    <Option value="Ban Giám Đốc">Ban Giám Đốc</Option>
                                    <Option value="Tổ Backend">Tổ Backend</Option>
                                    <Option value="Tổ Frontend">Tổ Frontend</Option>
                                    <Option value="IT">IT</Option>
                                    <Option value="HR">HR</Option>
                                    <Option value="Sales">Sales</Option>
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