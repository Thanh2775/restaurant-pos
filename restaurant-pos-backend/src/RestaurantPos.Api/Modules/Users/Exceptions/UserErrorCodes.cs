using System.Net;
using RestaurantPos.Api.Shared.Exceptions;

namespace RestaurantPos.Api.Modules.Users.Exceptions;

public static class UserErrorCodes
{
    public static readonly IErrorCode USER_NOT_FOUND = new ErrorCode(
        1101,
        "User not found.",
        HttpStatusCode.NotFound
    );

    public static readonly IErrorCode EMAIL_ALREADY_EXISTS = new ErrorCode(
        1102,
        "Email already exists.",
        HttpStatusCode.Conflict
    );

    public static readonly IErrorCode USER_INACTIVE = new ErrorCode(
        1103,
        "User account is inactive.",
        HttpStatusCode.Forbidden
    );

    public static readonly IErrorCode USER_UPDATED_INVALID = new ErrorCode(
        1104,
        "User CUSTOMER cannot be updated.",
        HttpStatusCode.Forbidden
    );
}
