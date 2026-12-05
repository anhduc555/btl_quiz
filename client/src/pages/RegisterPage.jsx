import PasswordInput from '../components/PasswordInput'
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import PageContainer from '../components/ui/PageContainer';
import PageHeader from '../components/ui/PageHeader';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Mật khẩu nhập lại không khớp.');
      return;
    }

    setLoading(true);
    try {
      const { name, email, password } = form;
      const { data } = await api.post('/auth/register', { name, email, password });
      login(data);
      navigate('/exams', { replace: true });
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
          title='Tạo tài khoản'
          description='Đăng ký tài khoản học sinh để tham gia các bài thi.'
          className='mb-6'
        />

        <form onSubmit={handleSubmit} className='grid gap-5'>
          {error && (
            <p className='rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-ui-caption text-danger' role='alert'>
              {error}
            </p>
          )}

          <Input
            label='Họ và tên'
            name='name'
            autoComplete='name'
            value={form.name}
            onChange={handleChange}
            required
          />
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
            autoComplete='new-password'
            hint='Mật khẩu cần có ít nhất 6 ký tự.'
            minLength={6}
            value={form.password}
            onChange={handleChange}
            required
          />
          <PasswordInput
            label='Nhập lại mật khẩu'
            name='confirmPassword'
            autoComplete='new-password'
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />

          <Button type='submit' size='lg' loading={loading} loadingText='Đang tạo tài khoản...'>
            Đăng ký
          </Button>
        </form>

        <p className='mt-5 text-ui-body text-ink-muted'>
          Đã có tài khoản?{' '}
          <Link className='font-semibold text-brand underline underline-offset-2 hover:text-brand-hover' to='/login'>
            Đăng nhập
          </Link>
        </p>
      </section>
    </PageContainer>
  );
}
