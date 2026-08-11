using TestPlatform.Domain.Configuration;

namespace TestPlatform.Domain.Entities;

public class AnswerOption : Auditable
{
    public Guid QuestionId { get; set; }
    public string Text { get; set; } = string.Empty;
    public bool IsCorrect { get; set; }

    public Question Question { get; set; } = null!;
}