import { Button, Form, Input, Steps } from 'antd';
import { MailOutlined, LockOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { requestPasswordReset, confirmPasswordReset } from './authService';

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [mockToken, setMockToken] = useState(''); // Để hiển thị token mock

  // Bước 1: Gửi yêu cầu reset
  const onRequestReset = async (values) => {
    setLoading(true);
    const result = await requestPasswordReset(values.email);
    setLoading(false);

    if (result.success) {
      setEmail(values.email);
      setCurrentStep(1);
      
      // Nếu là mock, lưu token để hiển thị
      if (result.mockToken) {
        setMockToken(result.mockToken);
      }
    }
  };

  // Bước 2: Xác nhận reset với token và mật khẩu mới
  const onConfirmReset = async (values) => {
    setLoading(true);
    const result = await confirmPasswordReset(email, values.token, values.newPassword);
    setLoading(false);

    if (result.success) {
      setCurrentStep(2);
    }
  };

  // Bước 3: Hoàn thành
  const goToLogin = () => {
    navigate('/login');
  };

  return (
    <div className="auth-container">
      <div className="auth-form-box">
        <div className="auth-logo-container">
          <Link to="/">
            <img src="/iconzamiga.png" alt="Company Logo" className="auth-logo" />
          </Link>
        </div>
        <h2 style={{ textAlign: 'center', marginBottom: 24 }}>Quên mật khẩu</h2>

        {/* Steps indicator */}
        <Steps
          current={currentStep}
          size="small"
          style={{ marginBottom: 32 }}
          items={[
            { title: 'Nhập Email', icon: <MailOutlined /> },
            { title: 'Đặt lại', icon: <LockOutlined /> },
            { title: 'Hoàn thành', icon: <CheckCircleOutlined /> },
          ]}
        />

        {/* Bước 1: Nhập email */}
        {currentStep === 0 && (
          <Form onFinish={onRequestReset} layout="vertical">
            <p style={{ color: '#666', marginBottom: 16 }}>
              Nhập email đã đăng ký, chúng tôi sẽ gửi mã xác thực cho bạn.
            </p>
            <Form.Item
              name="email"
              rules={[
                { required: true, message: 'Vui lòng nhập email!' },
                { type: 'email', message: 'Email không hợp lệ!' }
              ]}
            >
              <Input 
                prefix={<MailOutlined />}
                placeholder="Nhập email của bạn" 
                size="large"
              />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block size="large" loading={loading}>
                Gửi mã xác thực
              </Button>
            </Form.Item>
            <div style={{ textAlign: 'center' }}>
              <Button type="link" onClick={() => navigate('/login')}>
                Quay lại Đăng nhập
              </Button>
            </div>
          </Form>
        )}

        {/* Bước 2: Nhập token và mật khẩu mới */}
        {currentStep === 1 && (
          <Form onFinish={onConfirmReset} layout="vertical">
            <p style={{ color: '#666', marginBottom: 16 }}>
              Nhập mã xác thực đã gửi đến <strong>{email}</strong> và mật khẩu mới.
            </p>

            {/* Hiển thị mock token nếu có */}
            {mockToken && (
              <div style={{ 
                background: '#e6f7ff', 
                border: '1px solid #91d5ff',
                borderRadius: 4,
                padding: 12,
                marginBottom: 16
              }}>
                <strong>🔑 Mock Token:</strong> <code>{mockToken}</code>
                <br />
                <small style={{ color: '#666' }}>
                  (Copy token này vào ô bên dưới - chỉ hiện khi dùng Mock API)
                </small>
              </div>
            )}

            <Form.Item
              name="token"
              rules={[{ required: true, message: 'Vui lòng nhập mã xác thực!' }]}
            >
              <Input 
                prefix={<LockOutlined />}
                placeholder="Mã xác thực từ email" 
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="newPassword"
              rules={[
                { required: true, message: 'Vui lòng nhập mật khẩu mới!' },
                { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự!' }
              ]}
            >
              <Input.Password 
                prefix={<LockOutlined />}
                placeholder="Mật khẩu mới" 
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              dependencies={['newPassword']}
              rules={[
                { required: true, message: 'Vui lòng xác nhận mật khẩu!' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('newPassword') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('Mật khẩu xác nhận không khớp!'));
                  },
                }),
              ]}
            >
              <Input.Password 
                prefix={<LockOutlined />}
                placeholder="Xác nhận mật khẩu mới" 
                size="large"
              />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" block size="large" loading={loading}>
                Đổi mật khẩu
              </Button>
            </Form.Item>

            <div style={{ textAlign: 'center' }}>
              <Button type="link" onClick={() => setCurrentStep(0)}>
                ← Quay lại nhập email khác
              </Button>
            </div>
          </Form>
        )}

        {/* Bước 3: Hoàn thành */}
        {currentStep === 2 && (
          <div style={{ textAlign: 'center' }}>
            <CheckCircleOutlined style={{ fontSize: 64, color: '#52c41a', marginBottom: 16 }} />
            <h3>Đổi mật khẩu thành công!</h3>
            <p style={{ color: '#666' }}>
              Bạn có thể đăng nhập với mật khẩu mới.
            </p>
            <Button type="primary" size="large" onClick={goToLogin}>
              Đi đến Đăng nhập
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;

