import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className='border-b bg-white'>
      <div className='mx-auto flex max-w-6xl items-center justify-between px-4 py-3'>
        <Link to='/' className='font-bold text-lg'>Quiz App</Link>
        <div className='flex gap-4 text-sm'>
          <Link to='/login'>Đăng nhập</Link>
          <Link to='/register'>Đăng ký</Link>
          <Link to='/profile'>Hồ sơ</Link>
          <Link to='/teacher/users'>Quản lý người dùng</Link>
        </div>
      </div>
    </nav>
  );
}
