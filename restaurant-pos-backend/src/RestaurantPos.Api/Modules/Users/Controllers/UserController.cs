using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RestaurantPos.Api.Modules.Users.DTOs;
using RestaurantPos.Api.Modules.Users.Services;
using RestaurantPos.Api.Shared.DTOs;

namespace RestaurantPos.Api.Modules.Users.Controllers;

[ApiController]
[Route("api/users")]
public class UserController(UserService userService) : ControllerBase
{
    [Authorize(Roles = "ADMIN")]
    [HttpGet]
    public async Task<ActionResult<PaginatedResponse<UserResponse>>> GetUsers(
        [FromQuery] UserRequest request
    )
    {
        var result = await userService.GetUsersAsync(request);

        return Ok(result);
    }

    [Authorize]
    [HttpGet("{id:long}")]
    public async Task<ActionResult<ApiResponse<UserResponse>>> GetUserById(long id)
    {
        var result = await userService.GetUserByIdAsync(id);

        return Ok(ApiResponse<UserResponse>.Success(result, "Get user successfully."));
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<UserResponse>>> CreateUser(
        [FromBody] CreateUserRequest request
    )
    {
        var result = await userService.CreateUserAsync(request);

        return CreatedAtAction(
            nameof(GetUserById),
            new { id = result.Id },
            ApiResponse<UserResponse>.Success(result, "User created successfully.", 201)
        );
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPut("{id:long}")]
    public async Task<ActionResult<ApiResponse<UserResponse>>> UpdateUser(
        long id,
        [FromBody] UpdateUserRequest request
    )
    {
        var result = await userService.UpdateUserAsync(id, request);

        return Ok(ApiResponse<UserResponse>.Success(result, "User updated successfully."));
    }

    [Authorize(Roles = "ADMIN")]
    [HttpGet("stats")]
    public async Task<ActionResult<ApiResponse<UserStatsResponse>>> GetUserStats()
    {
        var result = await userService.GetUserStatsAsync();
        return Ok(ApiResponse<UserStatsResponse>.Success(result, "User stats successfully.", 200));
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPatch("{id:long}/status")]
    public async Task<ActionResult<ApiResponse<UserResponse>>> UpdateUserStatus(
        long id,
        [FromBody] UpdateUserStatusRequest request
    )
    {
        var result = await userService.UpdateUserStatusAsync(id, request.Status);

        return Ok(ApiResponse<UserResponse>.Success(result, "User status updated successfully."));
    }

    [Authorize(Roles = "ADMIN")]
    [HttpDelete("{id:long}")]
    public async Task<ActionResult<ApiResponse<UserResponse>>> DeleteUser(long id)
    {
        var result = await userService.DeleteUserAsync(id);

        return Ok(ApiResponse<UserResponse>.Success(result, "User status deleted successfully."));
    }
}
