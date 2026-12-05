using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using RestaurantPos.Api.Modules.Menu.Entities;

namespace RestaurantPos.Api.Modules.Inventory.Entities;

[Table("ingredients")]
public class Ingredient
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    [Required]
    [MaxLength(50)]
    public string IngredientCode { get; set; } = string.Empty;

    [Required]
    [MaxLength(160)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string BaseUnit { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; }

    public ICollection<ModifierOption> ModifierOptions { get; set; } = new List<ModifierOption>();

    public ICollection<StationInventory> StationInventories { get; set; } =
        new List<StationInventory>();

    public ICollection<MenuItemIngredient> MenuItemIngredients { get; set; } =
        new List<MenuItemIngredient>();
}
