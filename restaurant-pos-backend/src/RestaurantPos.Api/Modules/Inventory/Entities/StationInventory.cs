using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using RestaurantPos.Api.Modules.Menu.Entities;
using RestaurantPos.Api.Modules.Orders.Entities;
using RestaurantPos.Api.Shared.Enums;

namespace RestaurantPos.Api.Modules.Inventory.Entities;

[Table("station_inventory")]
public class StationInventory
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    public KitchenStationType KitchenStation { get; set; }

    public long IngredientId { get; set; }

    [Column(TypeName = "numeric(14,3)")]
    public decimal QuantityOnHand { get; set; }

    [Column(TypeName = "numeric(14,3)")]
    public decimal QuantityReserved { get; set; }

    [Column(TypeName = "numeric(14,3)")]
    public decimal MinimumQuantity { get; set; }

    public DateTime UpdatedAt { get; set; }

    [ForeignKey(nameof(IngredientId))]
    public Ingredient Ingredient { get; set; } = null!;

    public ICollection<OrderItemIngredient> OrderItemIngredients { get; set; } =
        new List<OrderItemIngredient>();
}
