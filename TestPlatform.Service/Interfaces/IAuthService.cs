using TestPlatform.Service.DTOs.Auth;

namespace TestPlatform.Service.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
    Task<AuthResponseDto> LoginAsync(LoginDto dto);
    Task<UserResponseDto> GetCurrentUserAsync(Guid userId);
}
