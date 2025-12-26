import { Link, useNavigate, useLocation } from "react-router-dom";
import { FaBell, FaChevronDown, FaUser } from "react-icons/fa";
import { MdMenu } from "react-icons/md";
import { useState, useEffect } from "react";
import { getCurrentUser, logoutUser } from "../../pages/Auth/authService";

export const Header = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUser(user);
  }, [location]);

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setShowDropdown(false);
    navigate('/login');
  };

  return (
    <header className="header-simple">
      <div className="header-simple-left">
        <button className="header-simple-menu-btn">
          <MdMenu size={24} />
        </button>
      </div>

      <div className="header-simple-right">
        {/* Quick Links */}
        <div className="header-simple-links">
          <button className="header-simple-link">
            <FaBell size={16} />
            <span>Thông báo</span>
            <FaChevronDown size={12} />
          </button>
        </div>

        {/* User Dropdown */}
        {currentUser ? (
          <div className="header-simple-user">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="header-simple-user-btn"
            >
              <span>{currentUser.fullname}</span>
              <FaChevronDown size={12} />
            </button>

            {showDropdown && (
              <div className="header-simple-dropdown">
                <button onClick={handleLogout} className="header-simple-dropdown-item">
                  Đăng xuất
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="header-simple-user">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="header-simple-avatar-btn"
            >
              <div className="header-simple-avatar">
                <FaUser size={16} />
              </div>
            </button>

            {showDropdown && (
              <div className="header-simple-dropdown header-simple-dropdown-auth">
                <Link to="/login" className="header-simple-dropdown-link" onClick={() => setShowDropdown(false)}>
                  Đăng nhập
                </Link>
                <Link to="/register" className="header-simple-dropdown-link" onClick={() => setShowDropdown(false)}>
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        )
        }
      </div>
    </header>
  );
};

