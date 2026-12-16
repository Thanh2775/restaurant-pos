using RestaurantPos.Api.Shared.DTOs;

namespace RestaurantPos.Api.Modules.Menu.DTOs.Categories;

public class CategorySearchRequest : PaginationRequest
{
    public string? Name { get; set; }
    public bool? IsActive { get; set; }
}
