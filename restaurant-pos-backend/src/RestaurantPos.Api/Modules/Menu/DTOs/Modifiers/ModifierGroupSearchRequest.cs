using RestaurantPos.Api.Shared.DTOs;

namespace RestaurantPos.Api.Modules.Menu.DTOs.Modifiers;

public class ModifierGroupSearchRequest : PaginationRequest
{
    public string? Name { get; set; }
    public long? MenuItemId { get; set; }
    public bool? IsRequired { get; set; }
}
