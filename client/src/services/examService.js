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


// Thêm hàm này để lấy toàn bộ danh sách đề thi
export const getExams = async () => {
  return await api.get('/exams'); 
};