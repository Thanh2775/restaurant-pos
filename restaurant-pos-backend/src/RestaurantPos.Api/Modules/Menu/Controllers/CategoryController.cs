using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RestaurantPos.Api.Modules.Menu.DTOs.Categories;
using RestaurantPos.Api.Modules.Menu.Services;

namespace RestaurantPos.Api.Modules.Menu.Controllers;

[ApiController]
[Route("api/categories")]
public class CategoryController(CategoryService categoryService) : ControllerBase
{
    // Admin, Staff, hoặc màn hình POS/QR đều có thể gọi để lấy danh sách
    // (POS/QR truyền query ?isActive=true&size=100)
    [HttpGet]
    public async Task<IActionResult> GetPaged([FromQuery] CategorySearchRequest request)
    {
        var result = await categoryService.GetPagedAsync(request);
        return Ok(result);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var result = await categoryService.GetByIdAsync(id);
        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "ADMIN")] // Hoặc [Authorize(Roles = "ADMIN")] tùy cách cấu hình RBAC của bạn
    public async Task<IActionResult> Create([FromBody] CategoryRequest request)
    {
        var result = await categoryService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:long}")]
    [Authorize(Roles = "ADMIN")] // Hoặc [Authorize(Roles = "ADMIN")] tùy cách cấu hình RBAC của bạn
    public async Task<IActionResult> Update(long id, [FromBody] CategoryRequest request)
    {
        var result = await categoryService.UpdateAsync(id, request);
        return Ok(result);
    }

    [HttpPatch("{id:long}/status")]
    [Authorize(Roles = "ADMIN")] // Hoặc [Authorize(Roles = "ADMIN")] tùy cách cấu hình RBAC của bạn
    public async Task<IActionResult> UpdateStatus(
        long id,
        [FromBody] UpdateCategoryStatusRequest request
    )
    {
        var result = await categoryService.UpdateStatusAsync(id, request);
        return Ok(result);
    }

    [HttpDelete("{id:long}")]
    [Authorize(Roles = "ADMIN")] // Hoặc [Authorize(Roles = "ADMIN")] tùy cách cấu hình RBAC của bạn
    public async Task<IActionResult> Delete(long id)
    {
        await categoryService.DeleteAsync(id);
        return NoContent();
    }
}
