import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import PageContainer from './ui/PageContainer';

export default function Layout() {
  return (
    <>
      <a className='skip-link' href='#main-content'>Bỏ qua điều hướng</a>
      <Navbar />
      <PageContainer as='main' id='main-content' tabIndex={-1} className='py-6 sm:py-8'>
        <Outlet />
      </PageContainer>
    </>
  );
}
