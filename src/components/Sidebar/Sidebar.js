import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Layout, Menu } from 'antd'; // Added Menu
import { getCurrentUser } from '../../pages/Auth/authService';
import { isMockApi } from '../../config/apiConfig';

import { MdWorkOutline, MdOutlineAssignmentTurnedIn } from 'react-icons/md';
import { IoHomeOutline } from 'react-icons/io5';
import { HiOutlineUsers } from 'react-icons/hi2';
import { BiBuildings } from 'react-icons/bi';
import { FaTasks } from 'react-icons/fa';
import { useSidebarTransition } from '../../contexts/SidebarContext';


const { Sider } = Layout;

/**
 * @constant {Array<Object>} MENU_ITEMS_CONFIG
 * @description
 * Cấu hình tập trung cho tất cả các mục menu có thể có trong thanh bên (sidebar).
 * Mỗi đối tượng trong mảng đại diện cho một mục menu và bao gồm các thuộc tính sau:
 * - `key`: Một chuỗi định danh duy nhất cho mục menu, thường là đường dẫn URL (ví dụ: '/dashboard').
 * - `icon`: Component icon được hiển thị bên cạnh nhãn menu (ví dụ: `<IoHomeOutline />`).
 * - `label`: Văn bản hiển thị cho mục menu (ví dụ: 'Tổng quan').
 * - `roles`: Một mảng các chuỗi đại diện cho các vai trò người dùng được phép xem mục menu này 
 *   (ví dụ: ['manager', 'admin']).
 *
 * Lợi ích của việc sử dụng cấu hình trung tâm này:
 * - **Dễ dàng quản lý**: Tất cả các liên kết điều hướng được định nghĩa ở một nơi duy nhất.
 * - **Dễ dàng mở rộng**: Thêm hoặc xóa các mục menu trở nên đơn giản, chỉ cần sửa đổi mảng này.
 * - **Kiểm soát quyền truy cập**: Dễ dàng xác định vai trò nào có thể thấy mục menu nào.
 */
const MENU_ITEMS_CONFIG = [
  { key: '/', icon: <IoHomeOutline size={20} />, label: 'Tổng quan', roles: ['admin', 'manager', 'user'] },
  { key: '/my-tasks', icon: <MdWorkOutline size={20} />, label: 'Công việc của tôi', roles: ['admin', 'manager', 'user'] },
  { key: '/dashboard', icon: <FaTasks size={20} />, label: 'Quản lý công việc', roles: ['admin', 'manager', 'user'] },
  { key: '/approvals', icon: <MdOutlineAssignmentTurnedIn size={20} />, label: 'Phê duyệt báo cáo', roles: ['admin', 'manager', 'user'] },
  { key: '/nhanvien', icon: <HiOutlineUsers size={20} />, label: 'Người dùng', roles: ['admin', 'manager', 'user'] },
  { key: '/units', icon: <BiBuildings size={20} />, label: 'Đơn vị', roles: ['admin', 'manager', 'user'] },
];

/**
 * The main sidebar component for the application.
 * It displays navigation links based on the current user's role.
 * @param {object} props - The component's props.
 * @param {boolean} props.collapsed - Whether the sidebar is currently collapsed.
 * @param {function} props.setCollapsed - Function to toggle the collapsed state.
 */
const Sidebar = React.memo(({ collapsed, setCollapsed }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const { isTransitioning } = useSidebarTransition();



  /**
   * Determines if the current user has permission to view a specific menu item.
   * @param {object} item - The menu item configuration object.
   * @returns {boolean} - True if the user can view the item, false otherwise.
   */
  const canViewItem = (item) => {
    if (item.type === 'divider') return true;
    // In mock API mode, all menu items are visible for easier testing.
    if (isMockApi()) return true;
    if (!currentUser) return false;
    const userRoles =
      currentUser?.roles?.map(r => r.toLowerCase())
      || (currentUser?.role ? [currentUser.role.toLowerCase()] : []);

    // The user can see the item if any of their roles are included in the item's 'roles' array.
    return userRoles.some(role => item.roles.includes(role));

  };

  // Filter the menu items based on the user's role and map them to the format required by Ant Design's Menu component.
  const menuItems = MENU_ITEMS_CONFIG
    .filter(canViewItem)
    .map(item => {
      if (item.type === 'divider') return { type: 'divider' };
      return {
        key: item.key,
        icon: item.icon,
        // Using react-router-dom's Link component for SPA navigation without page reloads.
        label: <Link to={item.key}>{item.label}</Link>,
        // Add onClick handler to ensure navigation works when clicking icon in collapsed state
        onClick: () => navigate(item.key),
      };
    });

  return (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
      className={`sidebar-simple ${isTransitioning ? 'transitioning' : ''}`}
    >
      {/* The logo and brand name, linking back to the homepage. */}
      <div className="sidebar-simple-header">
        <Link to="/" className="sidebar-simple-brand">
          <img
            src="/iconzamiga.png"
            alt="Zamiga Logo"
            className="sidebar-simple-brand-logo"
          />
          {!collapsed && <span className="sidebar-simple-brand-text">Zamiga</span>}
        </Link>
      </div>

      {/* The main navigation menu. */}
      <Menu
        mode="inline"
        theme="light"
        // The selectedKeys prop highlights the current page's link in the menu.
        selectedKeys={[location.pathname]}
        items={menuItems}
      />


    </Sider>
  );
});

export default Sidebar;