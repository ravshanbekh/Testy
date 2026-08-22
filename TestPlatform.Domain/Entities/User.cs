using TestPlatform.Domain.Configuration;

namespace TestPlatform.Domain.Entities;

public class User : Auditable
{
    public string FullName { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = "Student"; // "Admin" or "Student"
}
