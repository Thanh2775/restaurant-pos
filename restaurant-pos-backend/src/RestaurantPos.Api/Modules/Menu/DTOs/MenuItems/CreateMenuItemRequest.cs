using System.ComponentModel.DataAnnotations;
using RestaurantPos.Api.Shared.Enums;

namespace RestaurantPos.Api.Modules.Menu.DTOs.MenuItems;

public class CreateMenuItemRequest
{
    [Required]
    [StringLength(150, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Description { get; set; }

    [Range(typeof(decimal), "0.01", "999999999")]
    public decimal BasePrice { get; set; }

    [Required]
    public long CategoryId { get; set; }

    [Required]
    public KitchenStationType KitchenStation { get; set; }

    [Url]
    [StringLength(1000)]
    public string? ImageUrl { get; set; }

    public int DisplayOrder { get; set; }
}
