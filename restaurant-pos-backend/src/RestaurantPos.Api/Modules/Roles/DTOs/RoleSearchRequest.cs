using RestaurantPos.Api.Shared.DTOs;

namespace RestaurantPos.Api.Modules.Roles.DTOs;

public class RoleSearchRequest : PaginationRequest
{
    public string? Code { get; set; }
}
