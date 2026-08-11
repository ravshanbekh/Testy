using TestPlatform.Service.DTOs.Questions;

namespace TestPlatform.Service.Interfaces;

public interface IQuestionService
{
    Task<QuestionDto> CreateAsync(Guid testId, QuestionCreateDto dto);
    Task<QuestionDto> UpdateAsync(Guid id, QuestionUpdateDto dto);
    Task DeleteAsync(Guid id);
}