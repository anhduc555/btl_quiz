import { useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import PageContainer from './ui/PageContainer';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggleRef = useRef(null);

  const homePath = user
    ? user.role === 'teacher'
      ? '/teacher/questions'
      : '/exams'
    : '/login';

  const links = !user
    ? [
        { to: '/login', label: 'Đăng nhập' },
        { to: '/register', label: 'Đăng ký' },
      ]
    : user.role === 'teacher'
      ? [
          { to: '/teacher/exams', label: 'Đề thi' }, // Thêm nút Đề thi 
          { to: '/teacher/questions', label: 'Câu hỏi' },
          { to: '/teacher/users', label: 'Người dùng' },
          { to: '/profile', label: 'Hồ sơ' },
        ]
      : [
          { to: '/exams', label: 'Đề thi' },
          { to: '/submissions/history', label: 'Lịch sử' },
          { to: '/profile', label: 'Hồ sơ' },
        ];

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const handleMenuKeyDown = (event) => {
    if (event.key === 'Escape' && menuOpen) {
      setMenuOpen(false);
      menuToggleRef.current?.focus();
    }
  };

  return (
    <nav className='navbar' aria-label='Điều hướng chính' onKeyDown={handleMenuKeyDown}>
      <PageContainer as='div' maxWidth='6xl' className='navbar-inner'>
        <Link className='navbar-brand' to={homePath} onClick={() => setMenuOpen(false)}>
          <span className='navbar-logo' aria-hidden='true'>Đ</span>
          <span className='navbar-brand-copy'>
            <strong>Hệ thống thi trực tuyến</strong>
            <span>Khoa Công nghệ thông tin</span>
          </span>
        </Link>

        <button
          ref={menuToggleRef}
          className='navbar-toggle'
          type='button'
          aria-label={menuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
          aria-expanded={menuOpen}
          aria-controls='primary-navigation'
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden='true'>{menuOpen ? '×' : '☰'}</span>
        </button>

        <div id='primary-navigation' className={`navbar-menu ${menuOpen ? 'is-open' : ''}`}>
          <div className='navbar-links'>
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `navbar-link${isActive ? ' is-active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {user && (
            <div className='navbar-account'>
              <span className='navbar-user-name'>{user.name}</span>
              <button
                className='navbar-logout'
                type='button'
                onClick={handleLogout}
              >
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </PageContainer>
    </nav>
  );
}
