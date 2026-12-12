using RestaurantPos.Api.Modules.Users.Enum;
using RestaurantPos.Api.Shared.DTOs;

namespace RestaurantPos.Api.Modules.Users.DTOs;

public class UserRequest : PaginationRequest
{
    public string? FullName { get; set; }

    public string? Phone { get; set; }

    public StaffStatus? Status { get; set; }

    public string? RoleCode { get; set; }
}
