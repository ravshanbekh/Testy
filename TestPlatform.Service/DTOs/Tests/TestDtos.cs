using TestPlatform.Service.DTOs.Questions;

namespace TestPlatform.Service.DTOs.Tests;

public record TestCreateDto(Guid SubjectId, string Title, string? Description, int PassingPercentage);
public record TestUpdateDto(Guid SubjectId, string Title, string? Description, int PassingPercentage);
public record TestListDto(Guid Id, string Title, string SubjectName, int QuestionsCount, bool IsPublished);
public record TestDetailsDto(Guid Id, string Title, string? Description, int PassingPercentage, bool IsPublished, List<QuestionDto> Questions);
public record StudentTestDto(Guid Id, string Title, string? Description, int QuestionsCount, List<QuestionStudentDto> Questions);