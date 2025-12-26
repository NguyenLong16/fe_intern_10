import { Button, Form, Input, message, Alert } from 'antd';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { fetchCurrentUser, loginUser } from './authService';
import { useEffect, useState } from 'react';

const LoginPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [verifyMessage, setVerifyMessage] = useState(null);

  // Kiểm tra query params khi redirect từ link xác thực email
  useEffect(() => {
    const verified = searchParams.get('verified');
    const error = searchParams.get('error');

    if (verified === 'true') {
      setVerifyMessage({ type: 'success', text: '✅ Xác thực email thành công! Bạn có thể đăng nhập.' });
      message.success('Xác thực email thành công!');
    } else if (verified === 'false') {
      setVerifyMessage({ type: 'error', text: `❌ Xác thực thất bại: ${error || 'Token không hợp lệ'}` });
      message.error('Xác thực email thất bại!');
    }
  }, [searchParams]);

  const onFinish = async (values) => {
    console.log("value", values)
    const result = await loginUser(values.usernameOrEmail, values.password);


    if (result.success) {
      // Log thông tin đăng nhập thành công
      console.log('========================================');
      console.log('✅ ĐĂNG NHẬP THÀNH CÔNG!');
      console.log('👤 User:', result.user);
      console.log('🔑 Token:', localStorage.getItem('accessToken'));
      console.log('========================================');
      const userResult = await fetchCurrentUser()

      if (!userResult.success) {
        message.error("Không lấy được thông tin người dùng");
        return;
      }

      // Chuyển đến trang  dashboard ngay lập tức
      navigate('/dashboard');
    } else if (result.needVerification) {
      // Chưa xác thực email -> chuyển đến trang verify (Real API)
      console.log('⚠️ Tài khoản chưa xác thực email');
      setTimeout(() => {
        navigate('/verify-email');
      }, 1000);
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
        <h2 className="login-title">Đăng nhập</h2>

        {/* Hiển thị thông báo xác thực email */}
        {verifyMessage && (
          <Alert
            message={verifyMessage.text}
            type={verifyMessage.type}
            showIcon
            style={{ marginBottom: 16 }}
            closable
            onClose={() => setVerifyMessage(null)}
          />
        )}

        <Form
          name="login"
          onFinish={onFinish}
          autoComplete="off"
          layout="vertical"
        >
          <Form.Item
            name="usernameOrEmail"
            rules={[{ required: true, message: '' }]}
          >
            <Input
              placeholder="Tên đăng nhập"
              size="large"
              className="login-input"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '' }]}
            className="login-password-item"
          >
            <Input.Password
              placeholder="Mật khẩu"
              size="large"
              className="login-input"
            />
          </Form.Item>

          <div className="forgot-password-link-container">
            <button
              type="button"
              onClick={() => navigate('/forgot-password')}
              className="forgot-password-link"
            >
              Quên mật khẩu?
            </button>
          </div>

          <Form.Item className="login-submit-item">
            <Button
              type="primary"
              htmlType="submit"
              block
              size="large"
              className="login-submit-btn"
            >
              Đăng Nhập Ngay
            </Button>
          </Form.Item>

          <Form.Item className="login-register-item">
            <Link to="/register">
              <Button
                block
                size="large"
                className="login-register-btn"
              >
                Tạo tài khoản mới
              </Button>
            </Link>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
};

export default LoginPage;
