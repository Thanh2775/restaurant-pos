using System.ComponentModel.DataAnnotations;

namespace RestaurantPos.Api.Modules.Menu.DTOs.Modifiers;

public class UpdateModifierOptionStatusRequest
{
    [Required]
    public bool? IsAvailable { get; set; }
}
