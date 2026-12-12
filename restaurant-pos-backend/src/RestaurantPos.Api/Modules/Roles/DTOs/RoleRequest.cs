using System.ComponentModel.DataAnnotations;

namespace RestaurantPos.Api.Modules.Roles.DTOs;

public class RoleRequest
{
    [Required]
    [StringLength(50, MinimumLength = 2)]
    [RegularExpression(@"^[A-Z]+$", ErrorMessage = "Code chỉ được chứa chữ in hoa.")]
    public string Code { get; set; } = string.Empty;

    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [StringLength(255)]
    public string? Description { get; set; }
}
