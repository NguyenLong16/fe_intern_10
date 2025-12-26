import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Form, Input, Select, DatePicker, Button, Radio, Upload, message, Card, Row, Col } from 'antd';
import { SaveOutlined, RollbackOutlined, UploadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getCongViecById, createCongViec, updateCongViec } from '../../services/congviecService';
import { getAllNhanVien } from '../../services/nhanvienService';

const { Option } = Select;

// Constants from the original page
const UNITS = [
  { id: "d1", name: "Phòng Kinh doanh" },
  { id: "d2", name: "Phòng Kỹ thuật" },
  { id: "d3", name: "Phòng Nhân sự" },
];
const PRIORITY_OPTIONS = ["Cao", "Trung bình", "Thấp"];
const STATUS_OPTIONS = ["Chưa bắt đầu", "Đang thực hiện", "Chưa hoàn thành", "Hoàn thành", "Chậm tiến độ"];


const QuanLiCongViecForm = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [loading, setLoading] = useState(false);
  const [assignType, setAssignType] = useState("user");
  const [nhanVienOptions, setNhanVienOptions] = useState([]);
  const [fileList, setFileList] = useState([]);

  // Fetch employees for the assignee dropdown
  useEffect(() => {
    const fetchNhanVien = async () => {
      const result = await getAllNhanVien('');
      if (result.success) {
        setNhanVienOptions(result.data);
      }
    };
    fetchNhanVien();
  }, []);

  // Fetch task data if in edit mode
  useEffect(() => {
    if (isEditMode) {
      const fetchCongViec = async () => {
        setLoading(true);
        const result = await getCongViecById(Number(id));
        if (result.success && result.data) {
          const task = result.data;
          
          // Determine assign type based on data
          const isUnit = UNITS.some(unit => unit.name === task.nhanVien);
          const currentAssignType = isUnit ? "unit" : "user";
          setAssignType(currentAssignType);

          form.setFieldsValue({
            ...task,
            assignType: currentAssignType,
            // Find assigneeId based on name (mock data structure)
            assigneeId: isUnit 
              ? UNITS.find(u => u.name === task.nhanVien)?.id 
              : nhanVienOptions.find(nv => nv.tenNhanVien === task.nhanVien)?.id,
            ngayBatDau: task.ngayBatDau ? dayjs(task.ngayBatDau) : null,
            ngayKetThuc: task.ngayKetThuc ? dayjs(task.ngayKetThuc) : null,
          });
          setFileList(task.thanhPham || []);
        } else {
          message.error('Không tìm thấy công việc để chỉnh sửa.');
          navigate('/dashboard');
        }
        setLoading(false);
      };
      // Make sure nhanVienOptions is loaded before fetching task
      if (nhanVienOptions.length > 0) {
        fetchCongViec();
      }
    }
  }, [id, isEditMode, form, navigate, nhanVienOptions]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const assigneeName = values.assignType === 'user'
        ? nhanVienOptions.find(nv => nv.id === values.assigneeId)?.tenNhanVien
        : UNITS.find(u => u.id === values.assigneeId)?.name;

      const taskData = {
        ...values,
        nhanVien: assigneeName,
        ngayBatDau: values.ngayBatDau.format("YYYY-MM-DD"),
        ngayKetThuc: values.ngayKetThuc.format("YYYY-MM-DD"),
        thanhPham: fileList,
      };
      
      const result = isEditMode
        ? await updateCongViec(Number(id), taskData)
        : await createCongViec(taskData);

      if (result.success) {
        message.success(`Đã ${isEditMode ? 'cập nhật' : 'thêm'} công việc thành công!`);
        navigate('/dashboard');
      } else {
        message.error(result.error || 'Đã có lỗi xảy ra.');
      }
    } catch (error) {
      console.log('Validation Failed:', error);
      message.error('Đã có lỗi xảy ra khi lưu công việc.');
    } finally {
      setLoading(false);
    }
  };
  
  const assigneeOptions = useMemo(() => (assignType === "user" ? nhanVienOptions : UNITS), [assignType, nhanVienOptions]);

  const uploadProps = {
    fileList,
    beforeUpload: () => false,
    onChange: ({ fileList: newList }) => setFileList(newList),
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card
        title={isEditMode ? 'Chỉnh sửa công việc' : 'Thêm công việc mới'}
        bordered={false}
        extra={
            <Button icon={<RollbackOutlined />} onClick={() => navigate('/dashboard')} disabled={loading}>
                Quay lại danh sách
            </Button>
        }
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} disabled={loading}>
          <Form.Item name="tenCongViec" label="Tên công việc" rules={[{ required: true, message: "Vui lòng nhập tên công việc!" }]}>
            <Input placeholder="Nhập tên công việc" />
          </Form.Item>

          <Form.Item name="moTa" label="Mô tả">
            <Input.TextArea rows={3} placeholder="Nhập mô tả chi tiết cho công việc" />
          </Form.Item>

          <Row gutter={24}>
            <Col span={12}>
                <Form.Item name="assignType" label="Giao cho" initialValue="user">
                    <Radio.Group onChange={(e) => setAssignType(e.target.value)}>
                    <Radio value="user">Nhân viên</Radio>
                    <Radio value="unit">Đơn vị</Radio>
                    </Radio.Group>
                </Form.Item>
            </Col>
            <Col span={12}>
                 <Form.Item name="assigneeId" label={assignType === "user" ? "Chọn nhân viên" : "Chọn đơn vị"} rules={[{ required: true, message: "Vui lòng chọn người/đơn vị nhận việc!" }]}>
                    <Select showSearch placeholder="Chọn người hoặc đơn vị được giao" optionFilterProp="children">
                        {assigneeOptions.map((option) => (
                            <Option key={option.id} value={option.id}>
                                {assignType === "user" ? option.tenNhanVien : option.name}
                            </Option>
                        ))}
                    </Select>
                </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
             <Col span={12}>
                <Form.Item name="ngayBatDau" label="Ngày bắt đầu" rules={[{ required: true, message: "Vui lòng chọn ngày bắt đầu!" }]}>
                    <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
                </Form.Item>
             </Col>
             <Col span={12}>
                <Form.Item name="ngayKetThuc" label="Ngày kết thúc" rules={[{ required: true, message: "Vui lòng chọn ngày kết thúc!" }]}>
                    <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
                </Form.Item>
             </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
                <Form.Item name="doUuTien" label="Mức độ ưu tiên" initialValue="Trung bình" rules={[{ required: true }]}>
                    <Select>
                        {PRIORITY_OPTIONS.map(opt => <Select.Option key={opt} value={opt}>{opt}</Select.Option>)}
                    </Select>
                </Form.Item>
            </Col>
            <Col span={12}>
                <Form.Item name="trangThai" label="Trạng thái" initialValue="Chưa bắt đầu" rules={[{ required: true }]}>
                    <Select>
                        {STATUS_OPTIONS.map(opt => <Select.Option key={opt} value={opt}>{opt}</Select.Option>)}
                    </Select>
                </Form.Item>
            </Col>
          </Row>

          <Form.Item name="thanhPham" label="Thành phẩm (tệp đính kèm)">
            <Upload {...uploadProps}>
              <Button icon={<UploadOutlined />}>Chọn tệp</Button>
            </Upload>
          </Form.Item>

          <Form.Item style={{ marginTop: '24px', textAlign: 'right' }}>
            <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />} size="large">
              {isEditMode ? 'Lưu thay đổi' : 'Lưu công việc'}
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default QuanLiCongViecForm;
