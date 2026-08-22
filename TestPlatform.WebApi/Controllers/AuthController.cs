using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TestPlatform.Service.DTOs.Auth;
using TestPlatform.Service.Interfaces;
using TestPlatform.WebApi.Models;

namespace TestPlatform.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<ActionResult<ApiResponse<AuthResponseDto>>> Register([FromBody] RegisterDto dto)
    {
        var result = await _authService.RegisterAsync(dto);
        return StatusCode(201, new ApiResponse<AuthResponseDto>(201, "Muvaffaqiyatli ro'yxatdan o'tildi", result));
    }

    [HttpPost("login")]
    public async Task<ActionResult<ApiResponse<AuthResponseDto>>> Login([FromBody] LoginDto dto)
    {
        var result = await _authService.LoginAsync(dto);
        return Ok(new ApiResponse<AuthResponseDto>(200, "Tizimga muvaffaqiyatli kirildi", result));
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<UserResponseDto>>> GetMe()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            return Unauthorized(new ApiResponse<object>(401, "Avtorizatsiyadan o'tilmagan", null));

        var user = await _authService.GetCurrentUserAsync(userId);
        return Ok(new ApiResponse<UserResponseDto>(200, "Foydalanuvchi ma'lumotlari olindi", user));
    }
}
