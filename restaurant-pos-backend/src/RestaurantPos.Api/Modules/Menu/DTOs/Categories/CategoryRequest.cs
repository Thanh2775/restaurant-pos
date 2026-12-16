using System.ComponentModel.DataAnnotations;

namespace RestaurantPos.Api.Modules.Menu.DTOs.Categories;

public class CategoryRequest
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Description { get; set; }

    public int DisplayOrder { get; set; }
}
