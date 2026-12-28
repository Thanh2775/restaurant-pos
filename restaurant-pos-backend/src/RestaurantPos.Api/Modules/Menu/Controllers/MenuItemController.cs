using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RestaurantPos.Api.Modules.Menu.DTOs.MenuItems;
using RestaurantPos.Api.Modules.Menu.Services;
using RestaurantPos.Api.Shared.DTOs;

namespace RestaurantPos.Api.Modules.Menu.Controllers;

[ApiController]
[Route("api/menu-items")]
public class MenuItemController(MenuItemService menuItemService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PaginatedResponse<MenuItemResponse>>>> GetPaged(
        [FromQuery] MenuItemSearchRequest request
    )
    {
        var result = await menuItemService.GetPagedAsync(request);

        return Ok(
            ApiResponse<PaginatedResponse<MenuItemResponse>>.Success(
                result,
                "Menu items retrieved successfully."
            )
        );
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<ApiResponse<MenuItemResponse>>> GetById(long id)
    {
        var result = await menuItemService.GetByIdAsync(id);

        return Ok(
            ApiResponse<MenuItemResponse>.Success(result, "Menu item retrieved successfully.")
        );
    }

    [HttpPost]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<ApiResponse<MenuItemResponse>>> Create(
        [FromBody] CreateMenuItemRequest request
    )
    {
        var result = await menuItemService.CreateAsync(request);

        return CreatedAtAction(
            nameof(GetById),
            new { id = result.Id },
            ApiResponse<MenuItemResponse>.Success(result, "Menu item created successfully.")
        );
    }

    [HttpPut("{id:long}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<ApiResponse<MenuItemResponse>>> Update(
        long id,
        [FromBody] CreateMenuItemRequest request
    )
    {
        var result = await menuItemService.UpdateAsync(id, request);

        return Ok(ApiResponse<MenuItemResponse>.Success(result, "Menu item updated successfully."));
    }

    [HttpPatch("{id:long}/status")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<ApiResponse<MenuItemResponse>>> UpdateStatus(
        long id,
        [FromBody] UpdateMenuItemStatusRequest request
    )
    {
        var result = await menuItemService.UpdateStatusAsync(id, request.IsAvailable!.Value);

        return Ok(
            ApiResponse<MenuItemResponse>.Success(result, "Menu item status updated successfully.")
        );
    }

    [HttpDelete("{id:long}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<ApiResponse<object?>>> Delete(long id)
    {
        await menuItemService.DeleteAsync(id);

        return Ok(ApiResponse<object?>.Success(null, "Menu item deleted successfully."));
    }
}
