using Microsoft.AspNetCore.Mvc;
using TestPlatform.Service.DTOs.Attempts;
using TestPlatform.Service.DTOs.Tests;
using TestPlatform.Service.Interfaces;
using TestPlatform.WebApi.Models;

namespace TestPlatform.WebApi.Controllers;

[ApiController]
[Route("api/student-tests")]
public class StudentTestsController : ControllerBase
{
    private readonly ITestService _testService;
    private readonly IAttemptService _attemptService;

    public StudentTestsController(ITestService testService, IAttemptService attemptService)
    {
        _testService = testService;
        _attemptService = attemptService;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<StudentTestDto>>>> GetAllPublished()
    {
        var result = await _testService.GetStudentTestsAsync();
        return Ok(new ApiResponse<IEnumerable<StudentTestDto>>(200, "Nashr qilingan testlar olindi", result));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<StudentTestDto>>> GetById(Guid id)
    {
        var result = await _testService.GetStudentTestByIdAsync(id);
        return Ok(new ApiResponse<StudentTestDto>(200, "Test olindi", result));
    }

    [HttpPost("{id:guid}/submit")]
    public async Task<ActionResult<ApiResponse<TestResultDto>>> Submit(Guid id, SubmitTestDto dto)
    {
        var result = await _attemptService.SubmitTestAsync(id, dto);
        return Ok(new ApiResponse<TestResultDto>(200, "Test topshirildi va natija hisoblandi", result));
    }
}