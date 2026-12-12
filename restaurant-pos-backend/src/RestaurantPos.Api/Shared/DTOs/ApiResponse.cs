using System.Text.Json.Serialization;

namespace RestaurantPos.Api.Shared.DTOs;

public class ApiResponse<T>
{
    public int Code { get; set; }

    public string Message { get; set; } = string.Empty;

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public T? Result { get; set; }

    public static ApiResponse<T> Success(T? result, string message, int code = 200)
    {
        return new ApiResponse<T>
        {
            Code = code,
            Message = message,
            Result = result,
        };
    }
}
