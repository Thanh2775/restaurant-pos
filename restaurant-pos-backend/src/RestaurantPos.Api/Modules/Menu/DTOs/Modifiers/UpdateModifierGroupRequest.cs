using System.ComponentModel.DataAnnotations;

namespace RestaurantPos.Api.Modules.Menu.DTOs.Modifiers;

public class UpdateModifierGroupRequest
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    public bool IsRequired { get; set; }

    [Range(0, 100)]
    public int MinSelect { get; set; }

    [Range(1, 100)]
    public int MaxSelect { get; set; } = 1;
}
