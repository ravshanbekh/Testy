using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using TestPlatform.Data.IRepositories;
using TestPlatform.Domain.Entities;
using TestPlatform.Service.DTOs.Auth;
using TestPlatform.Service.Exceptions;
using TestPlatform.Service.Interfaces;

namespace TestPlatform.Service.Services;

public class AuthService : IAuthService
{
    private readonly IRepository<User> _userRepo;
    private readonly IConfiguration _configuration;

    public AuthService(IRepository<User> userRepo, IConfiguration configuration)
    {
        _userRepo = userRepo;
        _configuration = configuration;
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        var normalizedUsername = dto.Username.Trim().ToLower();

        if (await _userRepo.AnyAsync(u => u.Username.ToLower() == normalizedUsername))
            throw new ConflictException("Ushbu login (username) allaqachon ro'yxatdan o'tgan");

        var user = new User
        {
            FullName = dto.FullName.Trim(),
            Username = normalizedUsername,
            PasswordHash = HashPassword(dto.Password),
            Role = string.Equals(dto.Role, "Admin", StringComparison.OrdinalIgnoreCase) ? "Admin" : "Student"
        };

        await _userRepo.CreateAsync(user);
        await _userRepo.SaveChangesAsync();

        var token = GenerateJwtToken(user);

        return new AuthResponseDto
        {
            User = new UserResponseDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Username = user.Username,
                Role = user.Role,
                CreatedAt = user.CreatedAt
            },
            Token = token
        };
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
    {
        var normalizedUsername = dto.Username.Trim().ToLower();
        var users = await _userRepo.FindAsync(u => u.Username.ToLower() == normalizedUsername);
        var user = users.FirstOrDefault();

        if (user == null || !VerifyPassword(dto.Password, user.PasswordHash))
            throw new ValidationException("Login yoki parol noto'g'ri");


        var token = GenerateJwtToken(user);

        return new AuthResponseDto
        {
            User = new UserResponseDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Username = user.Username,
                Role = user.Role,
                CreatedAt = user.CreatedAt
            },
            Token = token
        };
    }

    public async Task<UserResponseDto> GetCurrentUserAsync(Guid userId)
    {
        var user = await _userRepo.GetByIdAsync(userId);
        if (user == null)
            throw new NotFoundException("Foydalanuvchi topilmadi");

        return new UserResponseDto
        {
            Id = user.Id,
            FullName = user.FullName,
            Username = user.Username,
            Role = user.Role,
            CreatedAt = user.CreatedAt
        };
    }

    #region Security & JWT Helpers

    public static string HashPassword(string password)
    {
        byte[] salt = RandomNumberGenerator.GetBytes(16);
        byte[] hash = Rfc2898DeriveBytes.Pbkdf2(
            Encoding.UTF8.GetBytes(password),
            salt,
            iterations: 100_000,
            hashAlgorithm: HashAlgorithmName.SHA256,
            outputLength: 32);

        return $"{Convert.ToBase64String(salt)}:{Convert.ToBase64String(hash)}";
    }

    public static bool VerifyPassword(string password, string storedHash)
    {
        var parts = storedHash.Split(':');
        if (parts.Length != 2) return false;

        byte[] salt = Convert.FromBase64String(parts[0]);
        byte[] expectedHash = Convert.FromBase64String(parts[1]);

        byte[] actualHash = Rfc2898DeriveBytes.Pbkdf2(
            Encoding.UTF8.GetBytes(password),
            salt,
            iterations: 100_000,
            hashAlgorithm: HashAlgorithmName.SHA256,
            outputLength: 32);

        return CryptographicOperations.FixedTimeEquals(expectedHash, actualHash);
    }

    private string GenerateJwtToken(User user)
    {
        var jwtKey = _configuration["Jwt:Key"] ?? "TestPlatform_Super_Secret_Security_Key_2026_!@#$%^";
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Username),
            new Claim(ClaimTypes.Role, user.Role),
            new Claim("fullName", user.FullName)
        };

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"] ?? "TestPlatform",
            audience: _configuration["Jwt:Audience"] ?? "TestPlatformClient",
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    #endregion
}
