import api from './api'; // Dùng cấu hình api chung của cả nhóm

// 1. Lấy danh sách đề thi
export const getExams = async () => {
  return await api.get('/exams');
};

// 2. Tạo đề thi mới (Dự phòng nếu chỗ nào còn dùng)
export const createExam = async (data) => {
  return await api.post('/exams', data);
};

// 3. Xuất bản đề thi (Cập nhật trạng thái)
export const publishExam = async (id) => {
  return await api.put(`/exams/${id}`, { status: 'published' });
};

// 4. Xóa đề thi
export const deleteExam = async (id) => {
  return await api.delete(`/exams/${id}`);
};