using System.ComponentModel.DataAnnotations;
using RestaurantPos.Api.Modules.Users.Enum;
using RestaurantPos.Api.Shared.Enums;

namespace RestaurantPos.Api.Modules.Users.DTOs;

public class UpdateUserRequest
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string FullName { get; set; } = string.Empty;

    [Phone]
    public string? Phone { get; set; }

    public StaffStatus? Status { get; set; }

    public KitchenStationType? KitchenStation { get; set; }

    [Required]
    [MinLength(1)]
    public List<long> RoleIds { get; set; } = [];
}
