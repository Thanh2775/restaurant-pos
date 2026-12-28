using RestaurantPos.Api.Shared.DTOs;
using RestaurantPos.Api.Shared.Enums;

namespace RestaurantPos.Api.Modules.Menu.DTOs.MenuItems;

public class MenuItemSearchRequest : PaginationRequest
{
    public string? Name { get; set; }
    public long? CategoryId { get; set; }
    public KitchenStationType? KitchenStation { get; set; }
    public bool? IsAvailable { get; set; }
}
