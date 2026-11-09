import api from './api';



// Gọi API lấy danh sách đề thi
export const getAllExams = () => {
  return api.get('/exams');
};




// Gọi API lấy chi tiết 1 đề thi
export const getExamById = (id) => {
  return api.get(`/exams/${id}`);
};




// Gọi API tạo đề thi mới
export const createExam = (examData) => {
  return api.post('/exams', examData);
};