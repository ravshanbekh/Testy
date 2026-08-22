import type {
  ApiResponse,
  SubjectResultDto,
  SubjectCreateDto,
  SubjectUpdateDto,
  TestListDto,
  TestDetailsDto,
  TestCreateDto,
  TestUpdateDto,
  StudentTestDto,
  SubmitTestDto,
  TestResultDto,
  QuestionCreateDto,
  QuestionUpdateDto,
  QuestionDto
} from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const json: ApiResponse<T> = await response.json();


  if (!response.ok || json.statusCode >= 400) {
    throw new Error(json.message || 'Xatolik yuz berdi');
  }

  return json.data;
}

export const api = {
  // Subjects
  getSubjects: () => request<SubjectResultDto[]>('/subjects'),
  getSubjectById: (id: string) => request<SubjectResultDto>(`/subjects/${id}`),
  createSubject: (dto: SubjectCreateDto) =>
    request<SubjectResultDto>('/subjects', {
      method: 'POST',
      body: JSON.stringify(dto),
    }),
  updateSubject: (id: string, dto: SubjectUpdateDto) =>
    request<SubjectResultDto>(`/subjects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    }),
  deleteSubject: (id: string) =>
    request<null>(`/subjects/${id}`, { method: 'DELETE' }),

  // Tests
  getTests: () => request<TestListDto[]>('/tests'),
  getTestById: (id: string) => request<TestDetailsDto>(`/tests/${id}`),
  createTest: (dto: TestCreateDto) =>
    request<TestListDto>('/tests', {
      method: 'POST',
      body: JSON.stringify(dto),
    }),
  updateTest: (id: string, dto: TestUpdateDto) =>
    request<TestListDto>(`/tests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    }),
  deleteTest: (id: string) =>
    request<null>(`/tests/${id}`, { method: 'DELETE' }),
  publishTest: (id: string) =>
    request<null>(`/tests/${id}/publish`, { method: 'PATCH' }),
  unpublishTest: (id: string) =>
    request<null>(`/tests/${id}/unpublish`, { method: 'PATCH' }),
  getTestResults: (testId: string) =>
    request<TestResultDto[]>(`/tests/${testId}/results`),

  // Questions
  createQuestion: (testId: string, dto: QuestionCreateDto) =>
    request<QuestionDto>(`/tests/${testId}/questions`, {
      method: 'POST',
      body: JSON.stringify(dto),
    }),
  updateQuestion: (id: string, dto: QuestionUpdateDto) =>
    request<QuestionDto>(`/questions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    }),
  deleteQuestion: (id: string) =>
    request<null>(`/questions/${id}`, { method: 'DELETE' }),

  // Student Tests
  getStudentTests: () => request<StudentTestDto[]>('/student-tests'),
  getStudentTestById: (id: string) =>
    request<StudentTestDto>(`/student-tests/${id}`),
  submitTest: (id: string, dto: SubmitTestDto) =>
    request<TestResultDto>(`/student-tests/${id}/submit`, {
      method: 'POST',
      body: JSON.stringify(dto),
    }),

  // Attempts
  getAttemptById: (id: string) => request<TestResultDto>(`/attempts/${id}`),
};
