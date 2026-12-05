import PasswordInput from '../components/PasswordInput';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import PageContainer from '../components/ui/PageContainer';
import PageHeader from '../components/ui/PageHeader';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await api.post('/auth/login', form);
      login(data);
      navigate(data.user.role === 'teacher' ? '/teacher/questions' : '/exams', {
        replace: true,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể kết nối đến máy chủ. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageContainer maxWidth='4xl' className='py-10 sm:py-16'>
      <section className='mx-auto max-w-md rounded-lg border border-line-soft bg-surface p-5 shadow-card sm:p-8'>
        <PageHeader
          eyebrow='Quiz Portal'
          title='Đăng nhập'
          description='Đăng nhập để tiếp tục vào hệ thống thi trực tuyến.'
          className='mb-6'
        />

        <form onSubmit={handleSubmit} className='grid gap-5'>
          {error && (
            <p className='rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-ui-caption text-danger' role='alert'>
              {error}
            </p>
          )}

          <Input
            label='Email'
            name='email'
            type='email'
            autoComplete='email'
            value={form.email}
            onChange={handleChange}
            required
          />
          <PasswordInput
            label='Mật khẩu'
            name='password'
            autoComplete='current-password'
            value={form.password}
            onChange={handleChange}
            required
          />

          <Button type='submit' size='lg' loading={loading} loadingText='Đang đăng nhập...'>
            Đăng nhập
          </Button>
        </form>

        <p className='mt-5 text-ui-body text-ink-muted'>
          Chưa có tài khoản?{' '}
          <Link className='font-semibold text-brand underline underline-offset-2 hover:text-brand-hover' to='/register'>
            Đăng ký
          </Link>
        </p>
      </section>
    </PageContainer>
  );
}
