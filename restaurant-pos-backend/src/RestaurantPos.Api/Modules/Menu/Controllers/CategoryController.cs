using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RestaurantPos.Api.Modules.Menu.DTOs.Categories;
using RestaurantPos.Api.Modules.Menu.Services;
using RestaurantPos.Api.Shared.DTOs;

namespace RestaurantPos.Api.Modules.Menu.Controllers;

[ApiController]
[Route("api/categories")]
public class CategoryController(CategoryService categoryService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PaginatedResponse<CategoryResponse>>>> GetPaged(
        [FromQuery] CategorySearchRequest request
    )
    {
        var result = await categoryService.GetPagedAsync(request);

        return Ok(
            ApiResponse<PaginatedResponse<CategoryResponse>>.Success(
                result,
                "Categories retrieved successfully."
            )
        );
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<ApiResponse<CategoryResponse>>> GetById(long id)
    {
        var result = await categoryService.GetByIdAsync(id);

        return Ok(
            ApiResponse<CategoryResponse>.Success(result, "Category retrieved successfully.")
        );
    }

    [HttpPost]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<ApiResponse<CategoryResponse>>> Create(
        [FromBody] CategoryRequest request
    )
    {
        var result = await categoryService.CreateAsync(request);

        return CreatedAtAction(
            nameof(GetById),
            new { id = result.Id },
            ApiResponse<CategoryResponse>.Success(result, "Category created successfully.")
        );
    }

    [HttpPut("{id:long}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<ApiResponse<CategoryResponse>>> Update(
        long id,
        [FromBody] CategoryRequest request
    )
    {
        var result = await categoryService.UpdateAsync(id, request);

        return Ok(ApiResponse<CategoryResponse>.Success(result, "Category updated successfully."));
    }

    [HttpPatch("{id:long}/status")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<ApiResponse<CategoryResponse>>> UpdateStatus(
        long id,
        [FromBody] UpdateCategoryStatusRequest request
    )
    {
        var result = await categoryService.UpdateStatusAsync(id, request);

        return Ok(
            ApiResponse<CategoryResponse>.Success(result, "Category status updated successfully.")
        );
    }

    [HttpDelete("{id:long}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<ActionResult<ApiResponse<object?>>> Delete(long id)
    {
        await categoryService.DeleteAsync(id);

        return Ok(ApiResponse<object?>.Success(null, "Category deleted successfully."));
    }
}
