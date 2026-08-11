using Microsoft.AspNetCore.Mvc;
using TestPlatform.Service.DTOs.Subjects;
using TestPlatform.Service.Interfaces;
using TestPlatform.WebApi.Models;

namespace TestPlatform.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SubjectsController : ControllerBase
{
    private readonly ISubjectService _service;

    public SubjectsController(ISubjectService service) => _service = service;

    [HttpPost]
    public async Task<ActionResult<ApiResponse<SubjectResultDto>>> Create(SubjectCreateDto dto)
    {
        var result = await _service.CreateAsync(dto);
        return StatusCode(201, new ApiResponse<SubjectResultDto>(201, "Fan muvaffaqiyatli yaratildi", result));
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<SubjectResultDto>>>> GetAll()
    {
        var result = await _service.GetAllAsync();
        return Ok(new ApiResponse<IEnumerable<SubjectResultDto>>(200, "Barcha fanlar olindi", result));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<SubjectResultDto>>> GetById(Guid id)
    {
        var result = await _service.GetByIdAsync(id);
        return Ok(new ApiResponse<SubjectResultDto>(200, "Fan ma'lumoti olindi", result));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<SubjectResultDto>>> Update(Guid id, SubjectUpdateDto dto)
    {
        var result = await _service.UpdateAsync(id, dto);
        return Ok(new ApiResponse<SubjectResultDto>(200, "Fan tahrirlandi", result));
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<object>>> Delete(Guid id)
    {
        await _service.DeleteAsync(id);
        return Ok(new ApiResponse<object>(200, "Fan o'chirildi", null));
    }
}