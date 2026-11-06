import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roles = [] }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to='/login' replace />;
  }

  if (roles.length > 0 && !roles.includes(user.role)) {
    return <div className='p-6'>Bạn không có quyền truy cập trang này.</div>;
  }

  return children;
}
