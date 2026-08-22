using System.ComponentModel.DataAnnotations;

namespace TestPlatform.Service.DTOs.Auth;

public class RegisterDto
{
    [Required(ErrorMessage = "Ism va familiyani kiritish majburiy")]
    [MaxLength(150)]
    public string FullName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Foydalanuvchi nomini (Username) kiritish majburiy")]
    [MinLength(3, ErrorMessage = "Username kamida 3 ta belgidan iborat bo'lishi kerak")]
    [MaxLength(100)]
    public string Username { get; set; } = string.Empty;

    [Required(ErrorMessage = "Parolni kiritish majburiy")]
    [MinLength(6, ErrorMessage = "Parol kamida 6 ta belgidan iborat bo'lishi kerak")]
    public string Password { get; set; } = string.Empty;

    public string Role { get; set; } = "Student"; // "Admin" or "Student"
}

public class LoginDto
{
    [Required(ErrorMessage = "Username kiritish majburiy")]
    public string Username { get; set; } = string.Empty;

    [Required(ErrorMessage = "Parol kiritish majburiy")]
    public string Password { get; set; } = string.Empty;
}

public class UserResponseDto
{
    public Guid Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class AuthResponseDto
{
    public UserResponseDto User { get; set; } = null!;
    public string Token { get; set; } = string.Empty;
}
