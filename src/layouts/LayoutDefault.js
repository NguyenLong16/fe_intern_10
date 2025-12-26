import React, { useState, useCallback } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Layout, Avatar, Dropdown, Badge, theme } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  BellOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { getCurrentUser, logoutUser } from '../pages/Auth/authService';
import { SidebarProvider, useSidebarTransition } from '../contexts/SidebarContext';
import Sidebar from '../components/Sidebar/Sidebar';

const { Header, Content, Footer } = Layout;

/**
 * Inner component that uses the SidebarContext
 */
const LayoutContent = () => {
  const navigate = useNavigate();
  // State to control whether the sidebar is collapsed or expanded.
  const [collapsed, setCollapsed] = useState(false);
  
  const currentUser = getCurrentUser();
  const { setIsTransitioning } = useSidebarTransition();

  /**
   * Handle sidebar collapse with transition state management
   */
  const handleToggleCollapse = useCallback(() => {
    // Set transitioning state to true
    setIsTransitioning(true);
    setCollapsed(prev => !prev);

    // Reset after transition completes (300ms)
    setTimeout(() => {
      setIsTransitioning(false);
    }, 300);
  }, [setIsTransitioning]);

  /**
   * Handles the user logout process.
   */
  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  // Menu items to display in the user dropdown when a user is logged in.
  const userMenuItems = [
    { key: 'profile', icon: <UserOutlined />, label: <Link to="/profile">Hồ sơ cá nhân</Link> },
    { type: 'divider' },
    { key: 'logout', icon: <LogoutOutlined />, label: 'Đăng xuất', onClick: handleLogout, danger: true },
  ];

  const guestMenuItems = [
    { key: 'login', label: <Link to="/login">Đăng nhập</Link> },
    { key: 'register', label: <Link to="/register">Đăng ký</Link> },
  ];

  return (
    <Layout className="layout-with-sidebar" style={{ backgroundColor: "#ffffffff" }}>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <Layout className="layout-content">
        <Header className="header-simple">
          <button
            className="header-simple-menu-btn"
            onClick={handleToggleCollapse}
            aria-label="Toggle sidebar"
          >
            {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </button>

          <div className="header-simple-right">
            <Badge count={5} size="small">
              <BellOutlined className="header-simple-link" />
            </Badge>

            <Dropdown
              menu={{ items: currentUser ? userMenuItems : guestMenuItems }}
              placement="bottomRight"
              trigger={['click']}
              popupRender={(menu) => (
                <div className="header-simple-dropdown">
                  {menu}
                </div>
              )}
            >
              <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <Avatar icon={<UserOutlined />} src={currentUser?.avatar} className="header-simple-avatar" />
                <span className="header-simple-link">{currentUser?.fullname || 'Tài khoản'}</span>
              </div>
            </Dropdown>
          </div>
        </Header>

        <Content className="main-content-area">
          <Outlet />
        </Content>

        <Footer className="footer-simple">
          <span className="footer-simple-copyright">Zamiga Task Management ©2025</span>
        </Footer>
      </Layout>
    </Layout>
  );
};

/**
 * LayoutDefault component wraps everything with SidebarProvider
 */
const LayoutDefault = () => {
  return (
    <SidebarProvider>
      <LayoutContent />
    </SidebarProvider>
  );
};

export default LayoutDefault;