using TestPlatform.Service.DTOs.Subjects;

namespace TestPlatform.Service.Interfaces;

public interface ISubjectService
{
    Task<SubjectResultDto> CreateAsync(SubjectCreateDto dto);
    Task<IEnumerable<SubjectResultDto>> GetAllAsync();
    Task<SubjectResultDto> GetByIdAsync(Guid id);
    Task<SubjectResultDto> UpdateAsync(Guid id, SubjectUpdateDto dto);
    Task DeleteAsync(Guid id);
}