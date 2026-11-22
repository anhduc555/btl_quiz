import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import ProfilePage from './pages/ProfilePage';
import UserManagePage from './pages/UserManagePage';
import StudentExamListPage from './pages/StudentExamListPage';
import ExamTakingPage from './pages/ExamTakingPage';
import ExamResultPage from './pages/ExamResultPage';
import SubmissionHistoryPage from './pages/SubmissionHistoryPage';
import QuestionListPage from './pages/QuestionListPage';

// Import 3 file thuộc Phần 3 của bạn:
import ExamList from './pages/ExamList';
import ExamForm from './pages/ExamForm';
import ExamDetail from './pages/ExamDetail';

import QuestionFormPage from './pages/QuestionFormPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path='/login' element={<LoginPage />} />
          <Route path='/register' element={<RegisterPage />} />

          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            {/* --- PHẦN CỦA HỌC SINH --- */}
            <Route
              path='/exams'
              element={
                <ProtectedRoute roles={['student']}>
                  <StudentExamListPage />
                </ProtectedRoute>
              }
            />
            <Route
              path='/exams/:examId/take'
              element={
                <ProtectedRoute roles={['student']}>
                  <ExamTakingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path='/submissions/history'
              element={
                <ProtectedRoute roles={['student']}>
                  <SubmissionHistoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path='/submissions/:id'
              element={
                <ProtectedRoute>
                  <ExamResultPage />
                </ProtectedRoute>
              }
            />
            <Route
              path='/profile'
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* --- PHẦN CỦA GIÁO VIÊN --- */}
            <Route
              path='/teacher/users'
              element={
                <ProtectedRoute roles={['teacher']}>
                  <UserManagePage />
                </ProtectedRoute>
              }
            />
            <Route
              path='/teacher/questions'
              element={
                <ProtectedRoute roles={['teacher']}>
                  <QuestionListPage />
                </ProtectedRoute>
              }
            />
            {/* Giữ nguyên code của TV-A, không đụng chạm */}
            <Route
              path='/teacher/questions/new'
              element={
                <ProtectedRoute roles={['teacher']}>
                  <QuestionFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path='/teacher/questions/:id/edit'
              element={
                <ProtectedRoute roles={['teacher']}>
                  <QuestionFormPage />
                </ProtectedRoute>
              }
            />
            
            {/* Phần 3: Tạo đề thi của Nhân */}
            <Route
              path='/teacher/exams'
              element={
                <ProtectedRoute roles={['teacher']}>
                  <ExamList />
                </ProtectedRoute>
              }
            />
            <Route
              path='/teacher/exams/create'
              element={
                <ProtectedRoute roles={['teacher']}>
                  <ExamForm />
                </ProtectedRoute>
              }
            />
            {/* SỬA CHỖ NÀY: Thêm Route dùng chung ExamForm cho tính năng Sửa */}
            <Route
              path='/teacher/exams/edit/:id'
              element={
                <ProtectedRoute roles={['teacher']}>
                  <ExamForm />
                </ProtectedRoute>
              }
            />
            <Route
              path='/teacher/exams/:id'
              element={
                <ProtectedRoute roles={['teacher']}>
                  <ExamDetail />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
