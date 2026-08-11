using TestPlatform.Data.IRepositories;
using TestPlatform.Domain.Entities;
using TestPlatform.Service.DTOs.Attempts;
using TestPlatform.Service.Exceptions;
using TestPlatform.Service.Interfaces;

namespace TestPlatform.Service.Services;

public class AttemptService : IAttemptService
{
    private readonly IRepository<Test> _testRepo;
    private readonly IRepository<TestAttempt> _attemptRepo;

    public AttemptService(IRepository<Test> testRepo, IRepository<TestAttempt> attemptRepo)
    {
        _testRepo = testRepo;
        _attemptRepo = attemptRepo;
    }

    public async Task<TestResultDto> SubmitTestAsync(Guid testId, SubmitTestDto dto)
    {
        var test = await _testRepo.GetByIdAsync(testId, "Questions.Options");
        if (test == null) throw new NotFoundException("Test topilmadi");
        if (!test.IsPublished) throw new ValidationException("Ushbu test hali nashr qilinmagan");

        if (dto.Answers.Count != test.Questions.Count)
            throw new ValidationException("Barcha savollarga to'liq javob berilishi shart");

        var submittedQuestionIds = dto.Answers.Select(a => a.QuestionId).ToList();
        if (submittedQuestionIds.Count != submittedQuestionIds.Distinct().Count())
            throw new ValidationException("Bir savolga bir necha javob yuborish mumkin emas");

        int totalScore = 0;
        int maxScore = test.Questions.Sum(q => q.Points);
        int correctCount = 0;

        var attempt = new TestAttempt
        {
            TestId = testId,
            StudentName = dto.StudentName,
            TotalQuestions = test.Questions.Count,
            MaxScore = maxScore,
            SubmittedAt = DateTime.UtcNow
        };

        foreach (var subAns in dto.Answers)
        {
            var question = test.Questions.FirstOrDefault(q => q.Id == subAns.QuestionId);
            if (question == null)
                throw new ValidationException($"Ushbu test tarkibiga kirmaydigan savol ID: {subAns.QuestionId}");

            var selectedOption = question.Options.FirstOrDefault(o => o.Id == subAns.SelectedOptionId);
            if (selectedOption == null)
                throw new ValidationException($"Ushbu savolga tegishli bo'lmagan option ID: {subAns.SelectedOptionId}");

            bool isCorrect = selectedOption.IsCorrect;
            int earnedPoints = isCorrect ? question.Points : 0;

            if (isCorrect) correctCount++;
            totalScore += earnedPoints;

            attempt.Answers.Add(new StudentAnswer
            {
                QuestionId = question.Id,
                SelectedOptionId = selectedOption.Id,
                IsCorrect = isCorrect,
                EarnedPoints = earnedPoints
            });
        }

        attempt.Score = totalScore;
        attempt.CorrectAnswersCount = correctCount;
        attempt.Percentage = maxScore > 0 ? Math.Round((decimal)totalScore / maxScore * 100, 2) : 0;
        attempt.IsPassed = attempt.Percentage >= test.PassingPercentage;

        await _attemptRepo.CreateAsync(attempt);
        await _attemptRepo.SaveChangesAsync();

        return new TestResultDto(
            attempt.Id,
            attempt.StudentName,
            attempt.Score,
            attempt.MaxScore,
            attempt.Percentage,
            attempt.CorrectAnswersCount,
            attempt.TotalQuestions,
            attempt.IsPassed,
            attempt.SubmittedAt
        );
    }

    public async Task<TestResultDto> GetByIdAsync(Guid id)
    {
        var attempt = await _attemptRepo.GetByIdAsync(id);
        if (attempt == null) throw new NotFoundException("Natija topilmadi");

        return new TestResultDto(
            attempt.Id,
            attempt.StudentName,
            attempt.Score,
            attempt.MaxScore,
            attempt.Percentage,
            attempt.CorrectAnswersCount,
            attempt.TotalQuestions,
            attempt.IsPassed,
            attempt.SubmittedAt
        );
    }
}