import api from './api';

export const getQuestions = (params) => api.get('/questions', { params });

export const getQuestion = (id) => api.get(`/questions/${id}`);

export const createQuestion = (data) => api.post('/questions', data);

export const updateQuestion = (id, data) => api.put(`/questions/${id}`, data);

export const deleteQuestion = (id) => api.delete(`/questions/${id}`);

export const getSubjects = () => api.get('/questions/subjects');
