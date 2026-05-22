import apiClient from './apiClient';

export const submitEvaluation = async (formData) => {
  const response = await apiClient.post('/evaluate', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 120000, // 2 min — OCR on large PDFs can be slow
  });
  return response.data.data;
};

export const getEvaluationStatus = async (evaluationId, signal) => {
  const response = await apiClient.get(`/evaluate/status/${evaluationId}`, { signal });
  return response.data.data;
};

export const getResults = async (signal) => {
  const response = await apiClient.get('/teacher/results', { signal });
  return response.data.data;
};

export const getResultById = async (id, signal) => {
  const response = await apiClient.get(`/teacher/results/${id}`, { signal });
  return response.data.data;
};
