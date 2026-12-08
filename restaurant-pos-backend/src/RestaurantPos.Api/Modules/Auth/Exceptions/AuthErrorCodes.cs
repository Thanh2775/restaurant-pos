using System.Net;
using RestaurantPos.Api.Shared.Exceptions;

namespace RestaurantPos.Api.Modules.Auth.Exceptions;

public static class AuthErrorCodes
{
    public static readonly IErrorCode INVALID_CREDENTIALS = new ErrorCode(
        1201,
        "Invalid email or password.",
        HttpStatusCode.Unauthorized
    );

    public static readonly IErrorCode INVALID_TOKEN = new ErrorCode(
        1202,
        "The token does not contain valid user information.",
        HttpStatusCode.Unauthorized
    );

    public static readonly IErrorCode INVALID_REFRESH_TOKEN = new ErrorCode(
        1203,
        "Refresh token is invalid or expired.",
        HttpStatusCode.Unauthorized
    );
}
