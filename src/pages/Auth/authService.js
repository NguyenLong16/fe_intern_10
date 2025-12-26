import { message } from 'antd';
import apiClient from '../../services/api';
import { isMockApi } from '../../config/apiConfig';

// ========================================
// ĐĂNG KÝ USER MỚI
// ========================================
export const registerUser = async (userData) => {
  try {
    if (isMockApi()) {
      // ===== MOCK API (json-server) =====
      // Kiểm tra username đã tồn tại chưa
      const usersResponse = await apiClient.get('/users', {
        params: { username: userData.username }
      });

      if (usersResponse.data.length > 0) {
        message.error('Tên đăng nhập đã tồn tại!');
        return { success: false, error: 'username_exists' };
      }

      // Kiểm tra email đã tồn tại chưa
      const emailResponse = await apiClient.get('/users', {
        params: { email: userData.email }
      });

      if (emailResponse.data.length > 0) {
        message.error('Email đã được đăng ký!');
        return { success: false, error: 'email_exists' };
      }

      // Tạo user mới
      const newUser = {
        fullname: userData.fullname,
        username: userData.username,
        email: userData.email,
        password: userData.password,
        role: "employee",
        isActive: true, // Mock: tự động active
        createdAt: new Date().toISOString()
      };

      const response = await apiClient.post('/users', newUser);
      message.success('Đăng ký thành công! Chuyển đến trang đăng nhập...');
      return { success: true, user: response.data };

    } else {
      // ===== REAL API (Backend .NET) =====
      const requestData = {
        Username: userData.username,
        Password: userData.password,
        ConfirmPassword: userData.confirmPassword || userData.password,
        FullName: userData.fullname,
        Email: userData.email,
        PhoneNumber: userData.phone || null
      };

      // Log data gửi đi để debug
      console.log('📤 Register Request Data:', requestData);

      const response = await apiClient.post('/auth/register', requestData);

      message.success('Đăng ký thành công! Vui lòng kiểm tra email để xác thực tài khoản.');
      return {
        success: true,
        data: response.data,
        needVerification: true
      };
    }
  } catch (error) {
    // Log chi tiết lỗi từ backend
    console.log('❌ Register Error:', error.response?.data);

    // Backend trả về { error: "message" }
    const errorData = error.response?.data;
    const errorMsg = errorData?.error || errorData?.message || errorData?.title ||
      (typeof errorData === 'string' ? errorData : 'Lỗi khi đăng ký!');

    // Hiển thị validation errors nếu có
    if (errorData?.errors) {
      console.log('Validation Errors:', errorData.errors);
      const firstError = Object.values(errorData.errors)[0];
      message.error(Array.isArray(firstError) ? firstError[0] : firstError);
    } else {
      message.error(typeof errorMsg === 'string' ? errorMsg : 'Lỗi khi đăng ký!');
    }

    return { success: false, error: errorMsg };
  }
};

// ========================================
// XÁC THỰC EMAIL (Chỉ dùng cho Real API)
// ========================================
export const verifyEmail = async (email, token) => {
  try {
    if (isMockApi()) {
      // Mock: không cần verify
      message.success('Xác thực thành công!');
      return { success: true };
    }

    // Real API
    await apiClient.post('/auth/verify', {
      Email: email,
      Token: token
    });

    message.success('Xác thực email thành công! Bạn có thể đăng nhập.');
    return { success: true };
  } catch (error) {
    const errorMsg = error.response?.data?.message || 'Token không hợp lệ hoặc đã hết hạn!';
    message.error(errorMsg);
    return { success: false, error: errorMsg };
  }
};

// ========================================
// ĐĂNG NHẬP
// ========================================
export const loginUser = async (usernameOrEmail, password) => {
  try {
    if (isMockApi()) {
      // ===== MOCK API (json-server) =====
      const response = await apiClient.get('/users', {
        params: { usernameOrEmail, password }
      });

      if (response.data.length > 0) {
        const user = response.data[0];

        // Lưu thông tin user đang đăng nhập
        const currentUser = {
          id: user.id,
          fullname: user.fullname,
          username: user.usernameOrEmail,
          email: user.email,
          role: user.role || "employee",
          token: "mock-jwt-token-" + Date.now()
        };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));

        message.success(`Chào mừng ${user.fullname}!`);
        return { success: true, user: currentUser };
      } else {
        message.error('Tên đăng nhập hoặc mật khẩu không đúng!');
        return { success: false, error: 'invalid_credentials' };
      }

    } else {
      // ===== REAL API (Backend .NET) =====
      console.log('📤 Login Request:', { Username: usernameOrEmail, Password: password });

      const response = await apiClient.post('/auth/login', {
        usernameOrEmail,
        password
      });

      console.log('📥 Login Response:', response.data);

      const { accessToken, refreshToken, user } = response.data;

      if (!accessToken || !user) {
        console.error('❌ Invalid response format:', response.data);
        message.error('Lỗi đăng nhập: Response không hợp lệ');
        return { success: false, error: 'invalid_response' };
      }

      // Lưu tokens
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      message.success(`Chào mừng ${user.fullName}!`);
      return { success: true };
    }
  } catch (error) {
    console.error('❌ Login Error:', error.response?.data || error.message);

    // Kiểm tra nếu chưa verify email (Real API)
    const errorData = error.response?.data;
    const errorMsg = errorData?.error || errorData?.message || 'Đăng nhập thất bại!';

    if (errorMsg.includes('chưa được xác thực') || errorMsg.includes('not verified')) {
      message.warning('Vui lòng xác thực email trước khi đăng nhập!');
      return { success: false, error: 'not_verified', needVerification: true };
    }

    message.error(typeof errorMsg === 'string' ? errorMsg : 'Tên đăng nhập hoặc mật khẩu không đúng!');
    return { success: false, error: errorMsg };
  }
};

// ========================================
// YÊU CẦU RESET MẬT KHẨU
// ========================================
export const requestPasswordReset = async (email) => {
  try {
    if (isMockApi()) {
      // Mock: giả lập gửi email thành công
      message.success('Mã reset đã được gửi đến email của bạn!');
      return { success: true, mockToken: 'mock-reset-token-123' };
    }

    // Real API
    await apiClient.post('/auth/reset/request', { Email: email });
    message.success('Mã reset đã được gửi đến email của bạn!');
    return { success: true };
  } catch (error) {
    const errorMsg = error.response?.data?.message || 'Email không tồn tại trong hệ thống!';
    message.error(errorMsg);
    return { success: false, error: errorMsg };
  }
};

// ========================================
// XÁC NHẬN RESET MẬT KHẨU
// ========================================
export const confirmPasswordReset = async (email, token, newPassword) => {
  try {
    if (isMockApi()) {
      // Mock: cập nhật password trong json-server
      const response = await apiClient.get('/users', { params: { email } });

      if (response.data.length > 0) {
        const user = response.data[0];
        await apiClient.patch(`/users/${user.id}`, { password: newPassword });
        message.success('Đổi mật khẩu thành công!');
        return { success: true };
      } else {
        message.error('Email không tồn tại!');
        return { success: false };
      }
    }

    // Real API
    await apiClient.post('/auth/reset/confirm', {
      Email: email,
      Token: token,
      NewPassword: newPassword
    });

    message.success('Đổi mật khẩu thành công!');
    return { success: true };
  } catch (error) {
    const errorMsg = error.response?.data?.message || 'Token không hợp lệ hoặc đã hết hạn!';
    message.error(errorMsg);
    return { success: false, error: errorMsg };
  }
};

// ========================================
// LẤY THÔNG TIN USER HIỆN TẠI
// ========================================
export const getCurrentUser = () => {
  const user = localStorage.getItem('currentUser');
  return user ? JSON.parse(user) : null;
};

// Lấy từ server (Real API)
export const fetchCurrentUser = async () => {
  try {
    const response = await apiClient.get("/user/me");

    const user = response.data;

    const roles = (user.roles || []).map(r => r.toLowerCase());

    const currentUser = {
      id: user.userId,
      fullname: user.fullName,
      username: user.username,
      email: user.email,
      phone: user.phoneNumber,
      roles,
      role: roles[1]
    };

    localStorage.setItem("currentUser", JSON.stringify(currentUser));

    return { success: true, user: currentUser };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || "Unauthorized"
    };
  }
};

// ========================================
// CẬP NHẬT PROFILE
// ========================================
export const updateProfile = async (data) => {
  try {
    const currentUser = getCurrentUser();

    if (isMockApi()) {
      // Mock: cập nhật trong json-server
      await apiClient.patch(`/users/${currentUser.id}`, {
        fullname: data.fullname,
        email: data.email
      });

      // Cập nhật localStorage
      const updatedUser = { ...currentUser, ...data };
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));

      message.success('Cập nhật thành công!');
      return { success: true };
    }

    // Real API
    await apiClient.put('/user/me', {
      FullName: data.fullname,
      PhoneNumber: data.phone
    });

    // Cập nhật localStorage
    const updatedUser = { ...currentUser, ...data };
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));

    message.success('Cập nhật thành công!');
    return { success: true };
  } catch (error) {
    message.error('Cập nhật thất bại!');
    return { success: false, error: error.message };
  }
};

// ========================================
// ĐĂNG XUẤT
// ========================================
export const logoutUser = () => {
  // Xóa tất cả dữ liệu đăng nhập
  localStorage.removeItem('currentUser');
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');

  message.success('Đăng xuất thành công!');
  return { success: true };
};

// ========================================
// KIỂM TRA ĐÃ ĐĂNG NHẬP CHƯA
// ========================================
export const isAuthenticated = () => {
  if (isMockApi()) {
    return getCurrentUser() !== null;
  }
  // Real API: kiểm tra accessToken
  return localStorage.getItem('accessToken') !== null;
};

// ========================================
// LẤY DANH SÁCH USERS (Admin only - Real API)
// ========================================
export const getAllUsers = async () => {
  try {
    if (isMockApi()) {
      const response = await apiClient.get('/users');
      return { success: true, users: response.data };
    }

    // Real API
    const response = await apiClient.get('/user');
    return { success: true, users: response.data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
