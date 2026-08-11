using System.Net;
using System.Text.Json;
using TestPlatform.Service.Exceptions;
using TestPlatform.WebApi.Models;

namespace TestPlatform.WebApi.Middlewares;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;

    public ExceptionHandlingMiddleware(RequestDelegate next) => _next = next;

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private static Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        context.Response.ContentType = "application/json";

        var (statusCode, message) = exception switch
        {
            NotFoundException => ((int)HttpStatusCode.NotFound, exception.Message),
            ValidationException => ((int)HttpStatusCode.BadRequest, exception.Message),
            ConflictException => ((int)HttpStatusCode.Conflict, exception.Message),
            _ => ((int)HttpStatusCode.InternalServerError, "Kutilmagan server xatoligi yuz berdi")
        };

        context.Response.StatusCode = statusCode;
        var response = new ApiResponse<object>(statusCode, message, null);

        return context.Response.WriteAsync(JsonSerializer.Serialize(response, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        }));
    }
}