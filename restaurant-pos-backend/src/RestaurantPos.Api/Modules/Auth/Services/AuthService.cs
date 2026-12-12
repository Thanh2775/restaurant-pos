using System.Security.Claims;
using RestaurantPos.Api.Modules.Auth.DTOs;
using RestaurantPos.Api.Modules.Auth.Exceptions;
using RestaurantPos.Api.Modules.Users.Enum;
using RestaurantPos.Api.Modules.Users.Repositories;
using RestaurantPos.Api.Shared.Exceptions;

namespace RestaurantPos.Api.Modules.Auth.Services;

public class AuthService(UserRepository users, JwtService jwt, SessionService sessions)
{
    public async Task<AuthTokenResult> LoginAsync(LoginRequest request)
    {
        var user = await users.GetByEmailWithRolesStatusAsync(request.Email.Trim());
        if (
            user is null
            || user.Status != StaffStatus.ACTIVE
            || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash)
        )
        {
            throw new AppException(AuthErrorCodes.INVALID_CREDENTIALS);
        }

        return new AuthTokenResult
        {
            AccessToken = jwt.CreateAccessToken(user),
            RefreshToken = await sessions.CreateAsync(user.Id),
        };
    }

    public async Task<AuthTokenResult> RefreshAsync(string refreshToken)
    {
        var userId = await sessions.RotateAsync(refreshToken);
        var user = await users.GetByIdWithRolesAsync(userId);
        if (user is null || user.Status != StaffStatus.ACTIVE)
        {
            throw new AppException(AuthErrorCodes.INVALID_REFRESH_TOKEN);
        }

        return new AuthTokenResult
        {
            AccessToken = jwt.CreateAccessToken(user),
            RefreshToken = await sessions.CreateAsync(user.Id),
        };
    }

    public Task LogoutAsync(string refreshToken) => sessions.RevokeAsync(refreshToken);

    public CurrentUserResponse GetCurrentUser(ClaimsPrincipal principal)
    {
        var id = principal.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? principal.FindFirstValue("sub");

        var email = principal.FindFirstValue(ClaimTypes.Email);

        if (!long.TryParse(id, out var userId) || email is null)
        {
            throw new AppException(AuthErrorCodes.INVALID_TOKEN);
        }

        return new CurrentUserResponse
        {
            Id = userId,
            Email = email,
            Roles = principal.FindAll(ClaimTypes.Role).Select(claim => claim.Value).ToArray(),
        };
    }
}
