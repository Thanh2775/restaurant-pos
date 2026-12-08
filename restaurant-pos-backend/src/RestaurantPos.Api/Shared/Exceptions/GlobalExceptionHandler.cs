using System.Net;
using Microsoft.AspNetCore.Diagnostics;
using RestaurantPos.Api.Shared.DTOs;

namespace RestaurantPos.Api.Shared.Exceptions;

public class GlobalExceptionHandler : IExceptionHandler
{
    private readonly ILogger<GlobalExceptionHandler> _logger;

    public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
    {
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken
    )
    {
        IErrorCode errorCode;

        if (exception is AppException appException)
        {
            errorCode = appException.ErrorCode;
        }
        else
        {
            _logger.LogError(exception, "An unexpected error occurred.");

            errorCode = new ErrorCode(
                1000,
                "An unexpected error occurred.",
                HttpStatusCode.InternalServerError
            );
        }

        httpContext.Response.StatusCode = (int)errorCode.StatusCode;

        var response = new ApiResponse<string>
        {
            Code = errorCode.Code,
            Message = errorCode.Message,
            Result = null,
        };

        await httpContext.Response.WriteAsJsonAsync(response, cancellationToken);

        return true;
    }
}
