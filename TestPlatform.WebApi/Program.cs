using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using TestPlatform.Data.Context;
using TestPlatform.Data.IRepositories;
using TestPlatform.Data.Repositories;
using TestPlatform.Service.Interfaces;
using TestPlatform.Service.Services;
using TestPlatform.WebApi.Middlewares;
using TestPlatform.WebApi.Models;

public partial class Program
{
    private static void Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        // DbContext
        builder.Services.AddDbContext<AppDbContext>(options =>
            options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

        // DI Repositories
        builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));

        // DI Services
        builder.Services.AddScoped<ISubjectService, SubjectService>();
        builder.Services.AddScoped<ITestService, TestService>();
        builder.Services.AddScoped<IQuestionService, QuestionService>();
        builder.Services.AddScoped<IAttemptService, AttemptService>();

        // Custom Validation Formatter
        builder.Services.AddControllers()
            .ConfigureApiBehaviorOptions(options =>
            {
                options.InvalidModelStateResponseFactory = context =>
                {
                    var errors = context.ModelState
                        .Where(e => e.Value?.Errors.Count > 0)
                        .Select(e => $"{e.Key}: {e.Value?.Errors.First().ErrorMessage}")
                        .ToList();

                    var response = new ApiResponse<object>(400, string.Join("; ", errors), null);
                    return new BadRequestObjectResult(response);
                };
            });

        // CORS
        builder.Services.AddCors(options =>
        {
            options.AddPolicy("AllowAll", policy =>
            {
                policy.AllowAnyOrigin()
                      .AllowAnyMethod()
                      .AllowAnyHeader();
            });
        });

        // OpenAPI & Scalar
        builder.Services.AddOpenApi();

        var app = builder.Build();

        using (var scope = app.Services.CreateScope())
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            dbContext.Database.EnsureCreated();
        }

        app.UseMiddleware<ExceptionHandlingMiddleware>();

        if (app.Environment.IsDevelopment())
        {
            app.MapOpenApi();
            app.MapScalarApiReference(options =>
            {
                options.Title = "Test Platforma API";
                options.Theme = ScalarTheme.Purple;
            });
        }

        app.UseCors("AllowAll");
        app.UseAuthorization();
        app.MapControllers();

        // Health check endpoint (used by Docker healthcheck)
        app.MapGet("/health", () => Results.Ok(new { status = "healthy" }))
           .ExcludeFromDescription();

        app.Run();
    }
}