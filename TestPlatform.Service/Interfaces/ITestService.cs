using TestPlatform.Service.DTOs.Attempts;
using TestPlatform.Service.DTOs.Tests;

namespace TestPlatform.Service.Interfaces;

public interface ITestService
{
    Task<TestListDto> CreateAsync(TestCreateDto dto);
    Task<IEnumerable<TestListDto>> GetAllAsync();
    Task<TestDetailsDto> GetByIdAsync(Guid id);
    Task<StudentTestDto> GetStudentTestByIdAsync(Guid id);
    Task<IEnumerable<StudentTestDto>> GetStudentTestsAsync();
    Task<TestListDto> UpdateAsync(Guid id, TestUpdateDto dto);
    Task DeleteAsync(Guid id);
    Task PublishAsync(Guid id);
    Task UnpublishAsync(Guid id);
    Task<IEnumerable<TestResultDto>> GetTestResultsAsync(Guid testId);
}