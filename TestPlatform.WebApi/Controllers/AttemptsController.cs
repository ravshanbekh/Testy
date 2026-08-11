using Microsoft.AspNetCore.Mvc;
using TestPlatform.Service.DTOs.Attempts;
using TestPlatform.Service.Interfaces;
using TestPlatform.WebApi.Models;

namespace TestPlatform.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AttemptsController : ControllerBase
{
    private readonly IAttemptService _service;

    public AttemptsController(IAttemptService service) => _service = service;

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<TestResultDto>>> GetById(Guid id)
    {
        var result = await _service.GetByIdAsync(id);
        return Ok(new ApiResponse<TestResultDto>(200, "Topshiriq natijasi olindi", result));
    }
}