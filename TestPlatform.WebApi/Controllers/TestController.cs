using Microsoft.AspNetCore.Mvc;
using TestPlatform.Service.DTOs.Attempts;
using TestPlatform.Service.DTOs.Tests;
using TestPlatform.Service.Interfaces;
using TestPlatform.WebApi.Models;

namespace TestPlatform.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TestsController : ControllerBase
{
    private readonly ITestService _service;

    public TestsController(ITestService service) => _service = service;

    [HttpPost]
    public async Task<ActionResult<ApiResponse<TestListDto>>> Create(TestCreateDto dto)
    {
        var result = await _service.CreateAsync(dto);
        return StatusCode(201, new ApiResponse<TestListDto>(201, "Test yaratildi", result));
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<TestListDto>>>> GetAll()
    {
        var result = await _service.GetAllAsync();
        return Ok(new ApiResponse<IEnumerable<TestListDto>>(200, "Testlar olindi", result));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<TestDetailsDto>>> GetById(Guid id)
    {
        var result = await _service.GetByIdAsync(id);
        return Ok(new ApiResponse<TestDetailsDto>(200, "Test tafsilotlari olindi", result));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<TestListDto>>> Update(Guid id, TestUpdateDto dto)
    {
        var result = await _service.UpdateAsync(id, dto);
        return Ok(new ApiResponse<TestListDto>(200, "Test tahrirlandi", result));
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<object>>> Delete(Guid id)
    {
        await _service.DeleteAsync(id);
        return Ok(new ApiResponse<object>(200, "Test o'chirildi", null));
    }

    [HttpPatch("{id:guid}/publish")]
    public async Task<ActionResult<ApiResponse<object>>> Publish(Guid id)
    {
        await _service.PublishAsync(id);
        return Ok(new ApiResponse<object>(200, "Test nashr qilindi", null));
    }

    [HttpPatch("{id:guid}/unpublish")]
    public async Task<ActionResult<ApiResponse<object>>> Unpublish(Guid id)
    {
        await _service.UnpublishAsync(id);
        return Ok(new ApiResponse<object>(200, "Test nashrdan olindi", null));
    }

    [HttpGet("{id:guid}/results")]
    public async Task<ActionResult<ApiResponse<IEnumerable<TestResultDto>>>> GetResults(Guid id)
    {
        var result = await _service.GetTestResultsAsync(id);
        return Ok(new ApiResponse<IEnumerable<TestResultDto>>(200, "Natijalar olindi", result));
    }
}