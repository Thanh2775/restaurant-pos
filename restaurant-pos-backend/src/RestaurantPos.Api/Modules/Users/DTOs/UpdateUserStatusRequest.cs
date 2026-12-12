using System.ComponentModel.DataAnnotations;
using RestaurantPos.Api.Modules.Users.Enum;

namespace RestaurantPos.Api.Modules.Users.DTOs;

public class UpdateUserStatusRequest
{
    [Required]
    public StaffStatus Status { get; set; }
}
