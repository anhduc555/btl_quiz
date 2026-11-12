import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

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

  return (
    <nav className='navbar'>
      <div className='navbar-inner'>
        <Link className='navbar-brand' to={homePath}>
          Quiz App
        </Link>

        <button
          className='navbar-toggle'
          type='button'
          aria-label='Mở hoặc đóng menu'
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          ☰
        </button>

        <div className={`navbar-links ${menuOpen ? 'is-open' : ''}`}>
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}

          {user && (
            <button
              className='navbar-logout'
              type='button'
              onClick={handleLogout}
            >
              Đăng xuất
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}