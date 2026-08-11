using TestPlatform.Data.IRepositories;
using TestPlatform.Domain.Entities;
using TestPlatform.Service.DTOs.Attempts;
using TestPlatform.Service.DTOs.Questions;
using TestPlatform.Service.DTOs.Tests;
using TestPlatform.Service.Exceptions;
using TestPlatform.Service.Interfaces;

namespace TestPlatform.Service.Services;

public class TestService : ITestService
{
    private readonly IRepository<Test> _testRepo;
    private readonly IRepository<Subject> _subjectRepo;

    public TestService(IRepository<Test> testRepo, IRepository<Subject> subjectRepo)
    {
        _testRepo = testRepo;
        _subjectRepo = subjectRepo;
    }

    public async Task<TestListDto> CreateAsync(TestCreateDto dto)
    {
        var subject = await _subjectRepo.GetByIdAsync(dto.SubjectId);
        if (subject == null) throw new NotFoundException("Biriktirilayotgan fan topilmadi");

        if (dto.PassingPercentage < 1 || dto.PassingPercentage > 100)
            throw new ValidationException("O'tish foizi 1 va 100 oralig'ida bo'lishi kerak");

        var test = new Test
        {
            SubjectId = dto.SubjectId,
            Title = dto.Title,
            Description = dto.Description,
            PassingPercentage = dto.PassingPercentage,
            IsPublished = false
        };

        await _testRepo.CreateAsync(test);
        await _testRepo.SaveChangesAsync();

        return new TestListDto(test.Id, test.Title, subject.Name, 0, test.IsPublished);
    }

    public async Task<IEnumerable<TestListDto>> GetAllAsync()
    {
        var tests = await _testRepo.GetAllAsync("Subject", "Questions");
        return tests.Select(t => new TestListDto(t.Id, t.Title, t.Subject.Name, t.Questions.Count, t.IsPublished));
    }

    public async Task<TestDetailsDto> GetByIdAsync(Guid id)
    {
        var test = await _testRepo.GetByIdAsync(id, "Questions.Options");
        if (test == null) throw new NotFoundException("Test topilmadi");

        var questionsDto = test.Questions.Select(q => new QuestionDto(
            q.Id,
            q.Text,
            q.Points,
            q.Options.Select(o => new AnswerOptionDto(o.Id, o.Text)).ToList()
        )).ToList();

        return new TestDetailsDto(test.Id, test.Title, test.Description, test.PassingPercentage, test.IsPublished, questionsDto);
    }

    public async Task<StudentTestDto> GetStudentTestByIdAsync(Guid id)
    {
        var test = await _testRepo.GetByIdAsync(id, "Questions.Options");
        if (test == null || !test.IsPublished) throw new NotFoundException("Test topilmadi yoki nashr qilinmagan");

        var questions = test.Questions.Select(q => new QuestionStudentDto(
            q.Id,
            q.Text,
            q.Points,
            q.Options.Select(o => new AnswerOptionStudentDto(o.Id, o.Text)).ToList()
        )).ToList();

        return new StudentTestDto(test.Id, test.Title, test.Description, questions.Count, questions);
    }

    public async Task<IEnumerable<StudentTestDto>> GetStudentTestsAsync()
    {
        var tests = await _testRepo.FindAsync(t => t.IsPublished, "Questions.Options");
        return tests.Select(test => new StudentTestDto(
            test.Id,
            test.Title,
            test.Description,
            test.Questions.Count,
            test.Questions.Select(q => new QuestionStudentDto(
                q.Id, q.Text, q.Points,
                q.Options.Select(o => new AnswerOptionStudentDto(o.Id, o.Text)).ToList()
            )).ToList()
        ));
    }

    public async Task<TestListDto> UpdateAsync(Guid id, TestUpdateDto dto)
    {
        var test = await _testRepo.GetByIdAsync(id, "Subject", "Questions");
        if (test == null) throw new NotFoundException("Test topilmadi");

        if (test.IsPublished)
            throw new ValidationException("Nashr qilingan testni tahrirlab bo'lmaydi. Avval unpublish qiling");

        var subject = await _subjectRepo.GetByIdAsync(dto.SubjectId);
        if (subject == null) throw new NotFoundException("Fan topilmadi");

        test.SubjectId = dto.SubjectId;
        test.Title = dto.Title;
        test.Description = dto.Description;
        test.PassingPercentage = dto.PassingPercentage;

        _testRepo.Update(test);
        await _testRepo.SaveChangesAsync();

        return new TestListDto(test.Id, test.Title, subject.Name, test.Questions.Count, test.IsPublished);
    }

    public async Task DeleteAsync(Guid id)
    {
        var test = await _testRepo.GetByIdAsync(id, "Attempts");
        if (test == null) throw new NotFoundException("Test topilmadi");

        if (test.Attempts.Any())
            throw new ConflictException("Ushbu testni studentlar topshirib bo'lganligi sababli uni o'chirib bo'lmaydi");

        _testRepo.Delete(test);
        await _testRepo.SaveChangesAsync();
    }

    public async Task PublishAsync(Guid id)
    {
        var test = await _testRepo.GetByIdAsync(id, "Questions");
        if (test == null) throw new NotFoundException("Test topilmadi");

        if (!test.Questions.Any())
            throw new ValidationException("Kamida 1 ta savoli bo'lmagan testni nashr qilish mumkin emas");

        test.IsPublished = true;
        _testRepo.Update(test);
        await _testRepo.SaveChangesAsync();
    }

    public async Task UnpublishAsync(Guid id)
    {
        var test = await _testRepo.GetByIdAsync(id);
        if (test == null) throw new NotFoundException("Test topilmadi");

        test.IsPublished = false;
        _testRepo.Update(test);
        await _testRepo.SaveChangesAsync();
    }

    public async Task<IEnumerable<TestResultDto>> GetTestResultsAsync(Guid testId)
    {
        var test = await _testRepo.GetByIdAsync(testId, "Attempts");
        if (test == null) throw new NotFoundException("Test topilmadi");

        return test.Attempts.Select(a => new TestResultDto(
            a.Id, a.StudentName, a.Score, a.MaxScore, a.Percentage, a.CorrectAnswersCount, a.TotalQuestions, a.IsPassed, a.SubmittedAt
        ));
    }
}