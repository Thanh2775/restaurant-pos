using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RestaurantPos.Api.Modules.Auth.DTOs;
using RestaurantPos.Api.Modules.Auth.Services;
using RestaurantPos.Api.Shared.DTOs;

namespace RestaurantPos.Api.Modules.Auth.Controllers;

[ApiController]
[Route("api/auths")]
public class AuthController(AuthService authService, IWebHostEnvironment environment)
    : ControllerBase
{
    [Authorize]
    [HttpGet("me")]
    public ActionResult<ApiResponse<CurrentUserResponse>> GetCurrentUser()
    {
        var result = authService.GetCurrentUser(User);

        return Ok(
            new ApiResponse<CurrentUserResponse>
            {
                Code = 200,
                Message = "Current user retrieved successfully.",
                Result = result,
            }
        );
    }

    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<ActionResult<ApiResponse<LoginResponse>>> Login(
        [FromBody] LoginRequest request
    )
    {
        var result = await authService.LoginAsync(request);
        SetRefreshTokenCookie(result.RefreshToken);

        return Ok(
            new ApiResponse<LoginResponse>
            {
                Code = 200,
                Message = "Login successful.",
                Result = new LoginResponse { AccessToken = result.AccessToken },
            }
        );
    }

    [AllowAnonymous]
    [HttpPost("refresh")]
    public async Task<ActionResult<ApiResponse<LoginResponse>>> Refresh()
    {
        var refreshToken = Request.Cookies["refreshToken"];

        var result = await authService.RefreshAsync(refreshToken ?? "");

        SetRefreshTokenCookie(result.RefreshToken);

        return Ok(
            new ApiResponse<LoginResponse>
            {
                Code = 200,
                Message = "Token refreshed.",
                Result = new LoginResponse { AccessToken = result.AccessToken },
            }
        );
    }

    [AllowAnonymous]
    [HttpPost("logout")]
    public async Task<ActionResult<ApiResponse<string>>> Logout()
    {
        var refreshToken = Request.Cookies["refreshToken"];

        if (!string.IsNullOrEmpty(refreshToken))
        {
            await authService.LogoutAsync(refreshToken);
        }

        Response.Cookies.Delete(
            "refreshToken",
            new CookieOptions
            {
                Path = "/api/auths",
                Secure = !environment.IsDevelopment(),
                SameSite = SameSiteMode.Lax,
            }
        );

        return Ok(
            new ApiResponse<string>
            {
                Code = 200,
                Message = "Logged out.",
                Result = "Success",
            }
        );
    }

    private void SetRefreshTokenCookie(string refreshToken)
    {
        Response.Cookies.Append(
            "refreshToken",
            refreshToken,
            new CookieOptions
            {
                HttpOnly = true,
                Secure = !environment.IsDevelopment(),
                SameSite = SameSiteMode.Lax,
                Expires = DateTimeOffset.UtcNow.AddDays(7),
                Path = "/api/auths",
            }
        );
    }
}
