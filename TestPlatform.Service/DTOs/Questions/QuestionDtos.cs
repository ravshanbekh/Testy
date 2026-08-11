namespace TestPlatform.Service.DTOs.Questions;

public record QuestionDto(Guid Id, string Text, int Points, List<AnswerOptionDto> Options);
public record AnswerOptionDto(Guid Id, string Text);

public record QuestionStudentDto(Guid Id, string Text, int Points, List<AnswerOptionStudentDto> Options);
public record AnswerOptionStudentDto(Guid Id, string Text);

public record QuestionCreateDto(string Text, int Points, List<AnswerOptionCreateDto> Options);
public record QuestionUpdateDto(string Text, int Points, List<AnswerOptionUpdateDto> Options);
public record AnswerOptionCreateDto(string Text, bool IsCorrect);
public record AnswerOptionUpdateDto(Guid? Id, string Text, bool IsCorrect);