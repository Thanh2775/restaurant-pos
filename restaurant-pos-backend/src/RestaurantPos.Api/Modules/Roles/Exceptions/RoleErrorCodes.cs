using System.Net;
using RestaurantPos.Api.Shared.Exceptions;

namespace RestaurantPos.Api.Modules.Roles.Exceptions;

public static class RoleErrorCodes
{
    public static readonly ErrorCode ROLE_NOT_FOUND = new ErrorCode(
        1201,
        "Role not found.",
        HttpStatusCode.NotFound
    );

    public static readonly ErrorCode CODE_ALREADY_EXISTS = new ErrorCode(
        1202,
        "Code already exists.",
        HttpStatusCode.Conflict
    );

    public static readonly ErrorCode USER_INACTIVE = new ErrorCode(
        1203,
        "User account is inactive.",
        HttpStatusCode.Forbidden
    );
}
