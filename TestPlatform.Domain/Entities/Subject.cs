using TestPlatform.Domain.Configuration;

namespace TestPlatform.Domain.Entities;

public class Subject : Auditable
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }

    public ICollection<Test> Tests { get; set; } = new List<Test>();
}