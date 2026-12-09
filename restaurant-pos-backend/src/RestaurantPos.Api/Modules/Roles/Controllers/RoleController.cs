using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RestaurantPos.Api.Modules.Roles.DTOs;
using RestaurantPos.Api.Modules.Roles.Services;
using RestaurantPos.Api.Shared.DTOs;

namespace RestaurantPos.Api.Modules.Roles.Controllers;

[ApiController]
[Route("api/roles")]
[Authorize(Roles = "ADMIN")]
public class RoleController(RoleService roleService) : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult<ApiResponse<RoleResponse>>> Create(
        [FromBody] RoleRequest request
    )
    {
        var result = await roleService.CreateAsync(request);

        return CreatedAtAction(
            nameof(GetPaged),
            ApiResponse<RoleResponse>.Success(result, "Role created successfully.", 201)
        );
    }

    [HttpPut("{id:long}")]
    public async Task<ActionResult<ApiResponse<RoleResponse>>> Update(
        [FromRoute] long id,
        [FromBody] RoleRequest request
    )
    {
        var result = await roleService.UpdateAsync(id, request);

        return Ok(ApiResponse<RoleResponse>.Success(result, "Role updated successfully."));
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<PaginatedResponse<RoleResponse>>>> GetPaged(
        [FromQuery] RoleSearchRequest request
    )
    {
        var result = await roleService.GetPagedAsync(request);

        return Ok(
            ApiResponse<PaginatedResponse<RoleResponse>>.Success(
                result,
                "Roles retrieved successfully."
            )
        );
    }
}
