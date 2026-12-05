using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using RestaurantPos.Api.Modules.Menu.Entities;

namespace RestaurantPos.Api.Modules.Inventory.Entities;

[Table("menu_item_ingredients")]
public class MenuItemIngredient
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    public long MenuItemId { get; set; }

    public long IngredientId { get; set; }

    [Column(TypeName = "numeric(14,3)")]
    public decimal QuantityPerServing { get; set; }

    [ForeignKey(nameof(MenuItemId))]
    public MenuItem MenuItem { get; set; } = null!;

    [ForeignKey(nameof(IngredientId))]
    public Ingredient Ingredient { get; set; } = null!;
}
