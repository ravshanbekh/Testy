using TestPlatform.Data.IRepositories;
using TestPlatform.Domain.Entities;
using TestPlatform.Service.DTOs.Questions;
using TestPlatform.Service.Exceptions;
using TestPlatform.Service.Interfaces;

namespace TestPlatform.Service.Services;

public class QuestionService : IQuestionService
{
    private readonly IRepository<Question> _questionRepo;
    private readonly IRepository<Test> _testRepo;

    public QuestionService(IRepository<Question> questionRepo, IRepository<Test> testRepo)
    {
        _questionRepo = questionRepo;
        _testRepo = testRepo;
    }

    public async Task<QuestionDto> CreateAsync(Guid testId, QuestionCreateDto dto)
    {
        var test = await _testRepo.GetByIdAsync(testId);
        if (test == null) throw new NotFoundException("Test topilmadi");

        if (dto.Options.Count != 4)
            throw new ValidationException("Har bir savol uchun aynan 4 ta javob varianti kiritilishi shart");

        if (dto.Options.Count(o => o.IsCorrect) != 1)
            throw new ValidationException("Faqatgina 1 ta javob varianti to'g'ri (IsCorrect = true) bo'lishi kerak");

        var question = new Question
        {
            TestId = testId,
            Text = dto.Text,
            Points = dto.Points,
            Options = dto.Options.Select(o => new AnswerOption
            {
                Text = o.Text,
                IsCorrect = o.IsCorrect
            }).ToList()
        };

        await _questionRepo.CreateAsync(question);
        await _questionRepo.SaveChangesAsync();

        return new QuestionDto(
            question.Id,
            question.Text,
            question.Points,
            question.Options.Select(o => new AnswerOptionDto(o.Id, o.Text)).ToList()
        );
    }

    public async Task<QuestionDto> UpdateAsync(Guid id, QuestionUpdateDto dto)
    {
        var question = await _questionRepo.GetByIdAsync(id, "Options");
        if (question == null) throw new NotFoundException("Savol topilmadi");

        if (dto.Options.Count != 4)
            throw new ValidationException("Savolda aynan 4 ta variant bo'lishi kerak");

        if (dto.Options.Count(o => o.IsCorrect) != 1)
            throw new ValidationException("Faqatgina 1 ta to'g'ri javob kiritilishi shart");

        question.Text = dto.Text;
        question.Points = dto.Points;

        // update options
        question.Options.Clear();
        foreach (var opt in dto.Options)
        {
            question.Options.Add(new AnswerOption
            {
                QuestionId = question.Id,
                Text = opt.Text,
                IsCorrect = opt.IsCorrect
            });
        }

        _questionRepo.Update(question);
        await _questionRepo.SaveChangesAsync();

        return new QuestionDto(
            question.Id,
            question.Text,
            question.Points,
            question.Options.Select(o => new AnswerOptionDto(o.Id, o.Text)).ToList()
        );
    }

    public async Task DeleteAsync(Guid id)
    {
        var question = await _questionRepo.GetByIdAsync(id);
        if (question == null) throw new NotFoundException("Savol topilmadi");

        _questionRepo.Delete(question);
        await _questionRepo.SaveChangesAsync();
    }
}