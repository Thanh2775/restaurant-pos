using RestaurantPos.Api.Modules.Menu.DTOs.Modifiers;
using RestaurantPos.Api.Shared.Enums;

namespace RestaurantPos.Api.Modules.Menu.DTOs.MenuItems;

public class MenuItemResponse
{
    public long Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal BasePrice { get; set; }
    public string? ImageUrl { get; set; }

    public long CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public KitchenStationType KitchenStation { get; set; }

    public int DisplayOrder { get; set; }
    public bool IsAvailable { get; set; }

    public List<ModifierGroupResponse> ModifierGroups { get; set; } = [];
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
