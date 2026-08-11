export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}

export interface SubjectResultDto {
  id: string;
  createdAt: string;
  updatedAt: string | null;
  name: string;
  description: string | null;
  testsCount: number;
}

export interface SubjectCreateDto {
  name: string;
  description?: string | null;
}

export interface SubjectUpdateDto {
  name: string;
  description?: string | null;
}

export interface TestListDto {
  id: string;
  title: string;
  subjectName: string;
  questionsCount: number;
  isPublished: boolean;
}

export interface AnswerOptionDto {
  id: string;
  text: string;
}

export interface QuestionDto {
  id: string;
  text: string;
  points: number;
  options: AnswerOptionDto[];
}

export interface TestDetailsDto {
  id: string;
  title: string;
  description: string | null;
  passingPercentage: number;
  isPublished: boolean;
  questions: QuestionDto[];
}

export interface TestCreateDto {
  subjectId: string;
  title: string;
  description?: string | null;
  passingPercentage: number;
}

export interface TestUpdateDto {
  subjectId: string;
  title: string;
  description?: string | null;
  passingPercentage: number;
}

export interface AnswerOptionStudentDto {
  id: string;
  text: string;
}

export interface QuestionStudentDto {
  id: string;
  text: string;
  points: number;
  options: AnswerOptionStudentDto[];
}

export interface StudentTestDto {
  id: string;
  title: string;
  description: string | null;
  questionsCount: number;
  questions: QuestionStudentDto[];
}

export interface SubmittedAnswerDto {
  questionId: string;
  selectedOptionId: string;
}

export interface SubmitTestDto {
  studentName: string;
  answers: SubmittedAnswerDto[];
}

export interface TestResultDto {
  attemptId: string;
  studentName: string;
  score: number;
  maxScore: number;
  percentage: number;
  correctAnswersCount: number;
  totalQuestions: number;
  isPassed: boolean;
  submittedAt: string;
}

export interface AnswerOptionCreateDto {
  text: string;
  isCorrect: boolean;
}

export interface QuestionCreateDto {
  text: string;
  points: number;
  options: AnswerOptionCreateDto[];
}

export interface QuestionUpdateDto {
  text: string;
  points: number;
  options: AnswerOptionCreateDto[];
}
