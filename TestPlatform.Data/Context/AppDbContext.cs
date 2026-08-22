using Microsoft.EntityFrameworkCore;
using TestPlatform.Domain.Configuration;
using TestPlatform.Domain.Entities;

namespace TestPlatform.Data.Context;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Subject> Subjects => Set<Subject>();
    public DbSet<Test> Tests => Set<Test>();
    public DbSet<Question> Questions => Set<Question>();
    public DbSet<AnswerOption> AnswerOptions => Set<AnswerOption>();
    public DbSet<TestAttempt> TestAttempts => Set<TestAttempt>();
    public DbSet<StudentAnswer> StudentAnswers => Set<StudentAnswer>();
    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Username)
            .IsUnique();
        modelBuilder.Entity<User>()
            .Property(u => u.FullName)
            .HasMaxLength(150)
            .IsRequired();
        modelBuilder.Entity<User>()
            .Property(u => u.Username)
            .HasMaxLength(100)
            .IsRequired();
        modelBuilder.Entity<User>()
            .Property(u => u.PasswordHash)
            .IsRequired();
        modelBuilder.Entity<User>()
            .Property(u => u.Role)
            .HasMaxLength(50)
            .HasDefaultValue("Student");


        // Subject
        modelBuilder.Entity<Subject>()
            .HasIndex(s => s.Name)
            .IsUnique();
        modelBuilder.Entity<Subject>()
            .Property(s => s.Name)
            .HasMaxLength(100)
            .IsRequired();
        modelBuilder.Entity<Subject>()
            .HasMany(s => s.Tests)
            .WithOne(t => t.Subject)
            .HasForeignKey(t => t.SubjectId)
            .OnDelete(DeleteBehavior.Restrict);

        // Test
        modelBuilder.Entity<Test>()
            .Property(t => t.Title)
            .HasMaxLength(150)
            .IsRequired();
        modelBuilder.Entity<Test>()
            .HasMany(t => t.Questions)
            .WithOne(q => q.Test)
            .HasForeignKey(q => q.TestId)
            .OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<Test>()
            .HasMany(t => t.Attempts)
            .WithOne(a => a.Test)
            .HasForeignKey(a => a.TestId)
            .OnDelete(DeleteBehavior.Restrict);

        // Question
        modelBuilder.Entity<Question>()
            .Property(q => q.Text)
            .HasMaxLength(500)
            .IsRequired();
        modelBuilder.Entity<Question>()
            .HasMany(q => q.Options)
            .WithOne(o => o.Question)
            .HasForeignKey(o => o.QuestionId)
            .OnDelete(DeleteBehavior.Cascade);

        // AnswerOption
        modelBuilder.Entity<AnswerOption>()
            .Property(o => o.Text)
            .HasMaxLength(300)
            .IsRequired();

        // TestAttempt
        modelBuilder.Entity<TestAttempt>()
            .Property(a => a.StudentName)
            .HasMaxLength(100)
            .IsRequired();
        modelBuilder.Entity<TestAttempt>()
            .HasMany(a => a.Answers)
            .WithOne(ans => ans.TestAttempt)
            .HasForeignKey(ans => ans.TestAttemptId)
            .OnDelete(DeleteBehavior.Cascade);

        // StudentAnswer unique index
        modelBuilder.Entity<StudentAnswer>()
            .HasIndex(sa => new { sa.TestAttemptId, sa.QuestionId })
            .IsUnique();
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var entries = ChangeTracker.Entries<Auditable>();

        foreach (var entry in entries)
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt = DateTime.UtcNow;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = DateTime.UtcNow;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}