using Microsoft.AspNetCore.Mvc;
using RestaurantPos.Api.Modules.Users.DTOs;
using RestaurantPos.Api.Modules.Users.Services;
using RestaurantPos.Api.Shared.DTOs;

namespace RestaurantPos.Api.Modules.Users.Controllers;

[ApiController]
[Route("api/users")]
public class UserController : ControllerBase
{
    private readonly UserService _userService;

    public UserController(UserService userService)
    {
        _userService = userService;
    }

    [HttpGet]
    public async Task<IActionResult> GetUsers([FromQuery] UserRequest request)
    {
        var result = await _userService.GetUsersAsync(request);

        return Ok(
            new ApiResponse<PaginatedResponse<UserResponse>>
            {
                Code = 200,
                Message = "Users get page success.",
                Result = result,
            }
        );
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetUserById(long id)
    {
        var result = await _userService.GetUserByIdAsync(id);

        return Ok(
            new ApiResponse<UserResponse>
            {
                Code = 200,
                Message = "Get id user success.",
                Result = result,
            }
        );
    }
}
