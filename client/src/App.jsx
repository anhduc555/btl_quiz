import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import UserManagePage from './pages/UserManagePage';
import StudentExamListPage from './pages/StudentExamListPage';
import ExamTakingPage from './pages/ExamTakingPage';
import ExamResultPage from './pages/ExamResultPage';
import SubmissionHistoryPage from './pages/SubmissionHistoryPage';
import QuestionListPage from './pages/QuestionListPage';
import QuestionFormPage from './pages/QuestionFormPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path='/login' element={<LoginPage />} />
          <Route path='/register' element={<RegisterPage />} />

          <Route element={<Layout />}>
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
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}