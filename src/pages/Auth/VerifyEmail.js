import { Button, Form, Input, Result } from 'antd';
import { MailOutlined } from '@ant-design/icons';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import { verifyEmail } from './authService';
import { isMockApi } from '../../config/apiConfig';

const VerifyEmailPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const emailFromState = location.state?.email || '';
  const [loading, setLoading] = useState(false);

  // Nếu đang dùng Mock API, chuyển thẳng về login
  if (isMockApi()) {
    return (
      <div className="auth-container">
        <Result
          status="success"
          title="Chế độ Mock API"
          subTitle="Không cần xác thực email khi dùng mock API. Bạn có thể đăng nhập ngay!"
          extra={[
            <Button type="primary" key="login" onClick={() => navigate('/login')}>
              Đi đến Đăng nhập
            </Button>
          ]}
        />
      </div>
    );
  }

  const onFinish = async (values) => {
    setLoading(true);
    const result = await verifyEmail(values.email, values.token);
    setLoading(false);
    
    if (result.success) {
      setTimeout(() => navigate('/login'), 1500);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-form-box">
        <div className="auth-logo-container">
          <Link to="/">
            <img src="/iconzamiga.png" alt="Company Logo" className="auth-logo" />
          </Link>
        </div>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <MailOutlined style={{ fontSize: 48, color: '#1890ff' }} />
          <h2 style={{ marginTop: 16 }}>Xác thực Email</h2>
          <p style={{ color: '#666' }}>
            Nhập mã xác thực đã được gửi đến email của bạn
          </p>
        </div>

        <Form
          name="verify-email"
          onFinish={onFinish}
          layout="vertical"
          initialValues={{ email: emailFromState }}
        >
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Vui lòng nhập email!' },
              { type: 'email', message: 'Email không hợp lệ!' }
            ]}
          >
            <Input 
              placeholder="Nhập email đã đăng ký" 
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="token"
            label="Mã xác thực"
            rules={[{ required: true, message: 'Vui lòng nhập mã xác thực!' }]}
          >
            <Input 
              placeholder="Nhập mã từ email" 
              size="large"
            />
          </Form.Item>

          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              block 
              size="large"
              loading={loading}
            >
              Xác thực
            </Button>
          </Form.Item>

          <div style={{ textAlign: 'center' }}>
            <Button type="link" onClick={() => navigate('/login')}>
              Quay lại Đăng nhập
            </Button>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default VerifyEmailPage;

