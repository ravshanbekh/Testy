using Microsoft.AspNetCore.Mvc;
using TestPlatform.Service.DTOs.Questions;
using TestPlatform.Service.Interfaces;
using TestPlatform.WebApi.Models;

namespace TestPlatform.WebApi.Controllers;

[ApiController]
[Route("api")]
public class QuestionsController : ControllerBase
{
    private readonly IQuestionService _service;

    public QuestionsController(IQuestionService service) => _service = service;

    [HttpPost("tests/{testId:guid}/questions")]
    public async Task<ActionResult<ApiResponse<QuestionDto>>> Create(Guid testId, QuestionCreateDto dto)
    {
        var result = await _service.CreateAsync(testId, dto);
        return StatusCode(201, new ApiResponse<QuestionDto>(201, "Savol qo'shildi", result));
    }

    [HttpPut("questions/{id:guid}")]
    public async Task<ActionResult<ApiResponse<QuestionDto>>> Update(Guid id, QuestionUpdateDto dto)
    {
        var result = await _service.UpdateAsync(id, dto);
        return Ok(new ApiResponse<QuestionDto>(200, "Savol tahrirlandi", result));
    }

    [HttpDelete("questions/{id:guid}")]
    public async Task<ActionResult<ApiResponse<object>>> Delete(Guid id)
    {
        await _service.DeleteAsync(id);
        return Ok(new ApiResponse<object>(200, "Savol o'chirildi", null));
    }
}