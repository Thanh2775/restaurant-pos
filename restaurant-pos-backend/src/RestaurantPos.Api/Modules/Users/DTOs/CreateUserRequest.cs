using System.ComponentModel.DataAnnotations;

namespace RestaurantPos.Api.Modules.Users.DTOs;

public class CreateUserRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MinLength(6)]
    public string Password { get; set; } = string.Empty;

    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string FullName { get; set; } = string.Empty;

    [Phone]
    [MaxLength(30)]
    public string? Phone { get; set; }

    [Required]
    [MinLength(1)]
    public List<long> RoleIds { get; set; } = [];
}
