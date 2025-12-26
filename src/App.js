
import React, { Suspense, lazy } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Layout chung của ứng dụng (có sidebar, header, footer)
const LayoutDefault = lazy(() => import('./layouts/LayoutDefault'));

// Import các trang (pages) của ứng dụng bằng lazy loading
const HomePage = lazy(() => import('./pages/Home/Home'));
const RegisterPage = lazy(() => import('./pages/Auth/Register'));
const LoginPage = lazy(() => import('./pages/Auth/Login'));
const VerifyEmailPage = lazy(() => import('./pages/Auth/VerifyEmail'));
const ForgotPasswordPage = lazy(() => import('./pages/Auth/ForgotPassword'));
const Error404Page = lazy(() => import('./pages/Error/Error404'));
const QuanLiCongViecPage = lazy(() => import('./pages/QuanLiCongViec/QuanLiCongViec'));
const QuanLiCongViecForm = lazy(() => import('./pages/QuanLiCongViec/QuanLiCongViecForm'));
const ChiTietQuanLiCongViecPage = lazy(() => import('./pages/QuanLiCongViec/ChiTietQuanLiCongViec')); // Thêm dòng này
const NhanVienPage = lazy(() => import('./pages/NhanVien/NhanVien'));
const NhanVienForm = lazy(() => import('./pages/NhanVien/NhanVienForm'));
const PheDuyetBaoCaoPage = lazy(() => import('./pages/PheDuyetBaoCao/PheDuyetBaoCao'));
const PheDuyetBaoCaoForm = lazy(() => import('./pages/PheDuyetBaoCao/PheDuyetBaoCaoForm'));
const CongViecCuaToiPage = lazy(() => import('./pages/CongViecCuaToi/CongViecCuaToi'));
const CongViecCuaToiForm = lazy(() => import('./pages/CongViecCuaToi/CongViecCuaToiForm'));
const ChiTietCongViecPage = lazy(() => import('./pages/CongViecCuaToi/ChiTietCongViec')); // Thêm dòng này

function App() {
  return (
    <>
      {/* BrowserRouter là component bao bọc toàn bộ ứng dụng để kích hoạt routing */}
      <BrowserRouter>
        {/* Suspense dùng để hiển thị fallback UI trong khi chờ lazy component được tải */}
        <Suspense fallback={<div>Loading...</div>}>
          {/* Routes dùng để định nghĩa các đường dẫn (route) khác nhau */}
          <Routes>
            {/*
            * =========================================================================
            * CÁC ROUTE CÔNG KHAI (PUBLIC ROUTES)
            * =========================================================================
            * Các route này dành cho việc xác thực (đăng nhập, đăng ký,...).
            * Chúng không sử dụng LayoutDefault vì không cần sidebar, header.
            * Người dùng có thể truy cập mà không cần đăng nhập.
            */}
            <Route path='login' element={<LoginPage />} />
            <Route path='register' element={<RegisterPage />} />
            <Route path='verify-email' element={<VerifyEmailPage />} />
            <Route path='forgot-password' element={<ForgotPasswordPage />} />
            <Route path='*' element={<Error404Page />} /> {/* Route bắt lỗi 404 cho các đường dẫn không tồn tại */}

            {/*
            * =========================================================================
            * CÁC ROUTE ĐƯỢC BẢO VỆ (PROTECTED ROUTES)
            * =========================================================================
            * Các route này là một phần của ứng dụng chính và yêu cầu người dùng phải đăng nhập.
            * Chúng được lồng bên trong LayoutDefault để có chung cấu trúc giao diện
            * (sidebar, header, footer).
            */}
            <Route element = {<LayoutDefault />}>
              {/* Trang chủ */}
              <Route path='/' element={<HomePage />} />
              
              {/* Quản lý công việc (dành cho manager) */}
              <Route path='dashboard' element={<QuanLiCongViecPage />} />
              <Route path='dashboard/new' element={<QuanLiCongViecForm />} />
              <Route path='dashboard/:id' element={<ChiTietQuanLiCongViecPage />} /> {/* Thêm dòng này */}
              <Route path='dashboard/:id/edit' element={<QuanLiCongViecForm />} />
              
              {/* Công việc của tôi (dành cho nhân viên) */}
              <Route path='my-tasks' element={<CongViecCuaToiPage />} />
              <Route path='my-tasks/:id' element={<ChiTietCongViecPage />} /> {/* Thêm dòng này */}
              <Route path='my-tasks/:id/update' element={<CongViecCuaToiForm />} />
              
              {/* Quản lý người dùng (dành cho admin) */}
              <Route path='nhanvien' element={<NhanVienPage />} />
              <Route path='nhanvien/new' element={<NhanVienForm />} />
              <Route path='nhanvien/:id/edit' element={<NhanVienForm />} />
              
              {/* Phê duyệt báo cáo (dành cho manager) */}
              <Route path='approvals' element={<PheDuyetBaoCaoPage />} />
              <Route path='approvals/:id/review' element={<PheDuyetBaoCaoForm />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </>
  );
}

export default App;
