import { useState } from 'react'; // 1. Import useState
import { Button, Form, Input } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from './authService';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false); // 2. State loading

  const onFinish = async (values) => {
    setLoading(true); // Bắt đầu loading

    try {
      // values chứa: fullname, username, email, password, confirmPassword
      const result = await registerUser(values);

      if (result.success) {
        // Đặt timeout để người dùng kịp đọc thông báo Success trước khi chuyển trang
        setTimeout(() => {
          if (result.needVerification) {
            navigate('/verify-email', { state: { email: values.email } });
          } else {
            navigate('/login');
          }
        }, 1500);
      } else {
        // Nếu thất bại thì tắt loading để user sửa lại form và bấm tiếp
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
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
        <h2 className="register-title">Đăng ký tài khoản</h2>

        <Form
          name="register"
          onFinish={onFinish}
          autoComplete="off"
          layout="vertical"
          scrollToFirstError // Tự cuộn đến trường bị lỗi nếu form dài
        >
          <Form.Item
            name="fullname"
            rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
          >
            <Input
              placeholder="Họ và tên"
              size="large"
              className="register-input"
            />
          </Form.Item>

          {/* Backend có PhoneNumber, nếu muốn thêm thì bỏ comment đoạn này */}
          {/* <Form.Item
            name="phone"
            rules={[{ pattern: /^[0-9]+$/, message: 'Số điện thoại chỉ được chứa số!' }]}
          >
            <Input 
              placeholder="Số điện thoại (Không bắt buộc)" 
              size="large"
              className="register-input"
            />
          </Form.Item> 
          */}

          <Form.Item
            name="username"
            rules={[
              { required: true, message: 'Vui lòng nhập tên đăng nhập!' },
              { min: 3, message: 'Tên đăng nhập tối thiểu 3 ký tự!' } // Validate khớp với Backend
            ]}
          >
            <Input
              placeholder="Tên đăng nhập"
              size="large"
              className="register-input"
            />
          </Form.Item>

          <Form.Item
            name="email"
            rules={[
              { required: true, message: 'Vui lòng nhập email!' },
              { type: 'email', message: 'Email không hợp lệ!' }
            ]}
          >
            <Input
              placeholder="Email"
              size="large"
              className="register-input"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: 'Vui lòng nhập mật khẩu!' },
              { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự!' }
            ]}
          >
            <Input.Password
              placeholder="Mật khẩu"
              size="large"
              className="register-input"
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              { required: true, message: 'Vui lòng xác nhận mật khẩu!' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Mật khẩu xác nhận không khớp!'));
                },
              }),
            ]}
          >
            <Input.Password
              placeholder="Xác nhận mật khẩu"
              size="large"
              className="register-input"
            />
          </Form.Item>

          <Form.Item className="register-submit-item">
            <Button
              type="primary"
              htmlType="submit"
              block
              size="large"
              className="register-submit-btn"
              loading={loading} // 3. Thêm loading vào button
              disabled={loading} // Disable khi đang call API
            >
              {loading ? 'Đang xử lý...' : 'Đăng Ký'}
            </Button>
          </Form.Item>

          <div className="register-login-link">
            Đã có tài khoản? <Link to="/login">Đăng nhập ngay</Link>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default RegisterPage;