using TestPlatform.Data.IRepositories;
using TestPlatform.Domain.Entities;
using TestPlatform.Service.DTOs.Subjects;
using TestPlatform.Service.Exceptions;
using TestPlatform.Service.Interfaces;

namespace TestPlatform.Service.Services;

public class SubjectService : ISubjectService
{
    private readonly IRepository<Subject> _subjectRepo;

    public SubjectService(IRepository<Subject> subjectRepo)
    {
        _subjectRepo = subjectRepo;
    }

    public async Task<SubjectResultDto> CreateAsync(SubjectCreateDto dto)
    {
        if (await _subjectRepo.AnyAsync(s => s.Name.ToLower() == dto.Name.ToLower()))
            throw new ConflictException("Ushbu nomli fan allaqachon mavjud");

        var subject = new Subject
        {
            Name = dto.Name,
            Description = dto.Description
        };

        await _subjectRepo.CreateAsync(subject);
        await _subjectRepo.SaveChangesAsync();

        return new SubjectResultDto(subject.Id, subject.CreatedAt, subject.UpdatedAt, subject.Name, subject.Description, 0);
    }

    public async Task<IEnumerable<SubjectResultDto>> GetAllAsync()
    {
        var subjects = await _subjectRepo.GetAllAsync("Tests");
        return subjects.Select(s => new SubjectResultDto(s.Id, s.CreatedAt, s.UpdatedAt, s.Name, s.Description, s.Tests.Count));
    }

    public async Task<SubjectResultDto> GetByIdAsync(Guid id)
    {
        var subject = await _subjectRepo.GetByIdAsync(id, "Tests");
        if (subject == null) throw new NotFoundException("Fan topilmadi");

        return new SubjectResultDto(subject.Id, subject.CreatedAt, subject.UpdatedAt, subject.Name, subject.Description, subject.Tests.Count);
    }

    public async Task<SubjectResultDto> UpdateAsync(Guid id, SubjectUpdateDto dto)
    {
        var subject = await _subjectRepo.GetByIdAsync(id, "Tests");
        if (subject == null) throw new NotFoundException("Fan topilmadi");

        if (await _subjectRepo.AnyAsync(s => s.Name.ToLower() == dto.Name.ToLower() && s.Id != id))
            throw new ConflictException("Ushbu nomli fan allaqachon mavjud");

        subject.Name = dto.Name;
        subject.Description = dto.Description;

        _subjectRepo.Update(subject);
        await _subjectRepo.SaveChangesAsync();

        return new SubjectResultDto(subject.Id, subject.CreatedAt, subject.UpdatedAt, subject.Name, subject.Description, subject.Tests.Count);
    }

    public async Task DeleteAsync(Guid id)
    {
        var subject = await _subjectRepo.GetByIdAsync(id, "Tests");
        if (subject == null) throw new NotFoundException("Fan topilmadi");

        if (subject.Tests.Any())
            throw new ConflictException("Ushbu fanga tegishli testlar borligi sababli uni o'chirishning imkoni yo'q");

        _subjectRepo.Delete(subject);
        await _subjectRepo.SaveChangesAsync();
    }
}