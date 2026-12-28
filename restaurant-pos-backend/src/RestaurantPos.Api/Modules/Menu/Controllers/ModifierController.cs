using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RestaurantPos.Api.Modules.Menu.DTOs.Modifiers;
using RestaurantPos.Api.Modules.Menu.Services;
using RestaurantPos.Api.Shared.DTOs;

namespace RestaurantPos.Api.Modules.Menu.Controllers;

[ApiController]
[Route("api/modifier-groups")]
public class ModifierController(ModifierService modifierService) : ControllerBase
{
    [HttpGet]
    public async Task<
        ActionResult<ApiResponse<PaginatedResponse<ModifierGroupResponse>>>
    > GetPagedGroups([FromQuery] ModifierGroupSearchRequest request)
    {
        var result = await modifierService.GetPagedGroupsAsync(request);

        return Ok(
            ApiResponse<PaginatedResponse<ModifierGroupResponse>>.Success(
                result,
                "Modifier groups retrieved successfully."
            )
        );
    }

    [HttpGet("menu-items/{menuItemId:long}")]
    public async Task<ActionResult<ApiResponse<List<ModifierGroupResponse>>>> GetByMenuItemId(
        long menuItemId
    )
    {
        var result = await modifierService.GetGroupsByMenuItemIdAsync(menuItemId);

        return Ok(
            ApiResponse<List<ModifierGroupResponse>>.Success(
                result,
                "Menu item modifier groups retrieved successfully."
            )
        );
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<ApiResponse<ModifierGroupResponse>>> GetGroupById(long id)
    {
        var result = await modifierService.GetGroupByIdAsync(id);

        return Ok(
            ApiResponse<ModifierGroupResponse>.Success(
                result,
                "Modifier group retrieved successfully."
            )
        );
    }

    [HttpPost]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<ApiResponse<ModifierGroupResponse>>> CreateGroup(
        [FromBody] CreateModifierGroupRequest request
    )
    {
        var result = await modifierService.CreateGroupAsync(request);

        return CreatedAtAction(
            nameof(GetGroupById),
            new { id = result.Id },
            ApiResponse<ModifierGroupResponse>.Success(
                result,
                "Modifier group created successfully."
            )
        );
    }

    [HttpPut("{id:long}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<ApiResponse<ModifierGroupResponse>>> UpdateGroup(
        long id,
        [FromBody] UpdateModifierGroupRequest request
    )
    {
        var result = await modifierService.UpdateGroupAsync(id, request);

        return Ok(
            ApiResponse<ModifierGroupResponse>.Success(
                result,
                "Modifier group updated successfully."
            )
        );
    }

    [HttpDelete("{id:long}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<ApiResponse<object?>>> DeleteGroup(long id)
    {
        await modifierService.DeleteGroupAsync(id);

        return Ok(ApiResponse<object?>.Success(null, "Modifier group deleted successfully."));
    }

    [HttpPost("options/{groupId:long}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<ApiResponse<ModifierOptionResponse>>> CreateOption(
        long groupId,
        [FromBody] ModifierOptionRequest request
    )
    {
        var result = await modifierService.CreateOptionAsync(groupId, request);

        return StatusCode(
            StatusCodes.Status201Created,
            ApiResponse<ModifierOptionResponse>.Success(
                result,
                "Modifier option created successfully."
            )
        );
    }

    [HttpPut("options/{optionId:long}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<ApiResponse<ModifierOptionResponse>>> UpdateOption(
        long optionId,
        [FromBody] ModifierOptionRequest request
    )
    {
        var result = await modifierService.UpdateOptionAsync(optionId, request);

        return Ok(
            ApiResponse<ModifierOptionResponse>.Success(
                result,
                "Modifier option updated successfully."
            )
        );
    }

    [HttpPatch("options/{optionId:long}/status")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<ApiResponse<ModifierOptionResponse>>> UpdateOptionStatus(
        long optionId,
        [FromBody] UpdateModifierOptionStatusRequest request
    )
    {
        var result = await modifierService.UpdateOptionStatusAsync(
            optionId,
            request.IsAvailable!.Value
        );

        return Ok(
            ApiResponse<ModifierOptionResponse>.Success(
                result,
                "Modifier option status updated successfully."
            )
        );
    }

    [HttpDelete("options/{optionId:long}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<ApiResponse<object?>>> DeleteOption(long optionId)
    {
        await modifierService.DeleteOptionAsync(optionId);

        return Ok(ApiResponse<object?>.Success(null, "Modifier option deleted successfully."));
    }
}
