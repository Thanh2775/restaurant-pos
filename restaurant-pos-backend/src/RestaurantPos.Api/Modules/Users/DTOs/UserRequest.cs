using RestaurantPos.Api.Modules.Users.Enum;

namespace RestaurantPos.Api.Modules.Users.DTOs;

public class UserRequest
{
    public string? FullName { get; set; }

    public string? Phone { get; set; }

    public StaffStatus? Status { get; set; }

    public int Page { get; set; } = 1;

    public int Size { get; set; } = 10;
}
