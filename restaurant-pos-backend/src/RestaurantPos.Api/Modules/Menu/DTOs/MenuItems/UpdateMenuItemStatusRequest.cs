using System.ComponentModel.DataAnnotations;

namespace RestaurantPos.Api.Modules.Menu.DTOs.MenuItems;

public class UpdateMenuItemStatusRequest
{
    [Required]
    public bool? IsAvailable { get; set; }
}
