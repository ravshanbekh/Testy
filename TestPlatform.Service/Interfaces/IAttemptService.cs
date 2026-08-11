using TestPlatform.Service.DTOs.Attempts;

namespace TestPlatform.Service.Interfaces;

public interface IAttemptService
{
    Task<TestResultDto> SubmitTestAsync(Guid testId, SubmitTestDto dto);
    Task<TestResultDto> GetByIdAsync(Guid id);
}