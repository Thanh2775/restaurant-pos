using RestaurantPos.Api.Modules.Users.Enum;
using RestaurantPos.Api.Shared.Enums;

namespace RestaurantPos.Api.Modules.Users.DTOs;

public class UserResponse
{
    public long Id { get; set; }

    public string Email { get; set; } = string.Empty;

    public string FullName { get; set; } = string.Empty;

    public string? Phone { get; set; }

    public StaffStatus Status { get; set; }

    public KitchenStationType? KitchenStation { get; set; }

    public List<string> Roles { get; set; } = [];
    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }
}
