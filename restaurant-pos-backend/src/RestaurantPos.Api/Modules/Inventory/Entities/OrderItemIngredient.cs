using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using RestaurantPos.Api.Modules.Inventory.Enum;
using RestaurantPos.Api.Modules.Orders.Entities;

namespace RestaurantPos.Api.Modules.Inventory.Entities;

[Table("order_item_ingredients")]
public class OrderItemIngredient
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    public long OrderItemId { get; set; }

    public long StationInventoryId { get; set; }

    public long IngredientId { get; set; }

    [Column(TypeName = "numeric(14,3)")]
    public decimal QuantityRequired { get; set; }

    [Required]
    [MaxLength(20)]
    public string UnitSnapshot { get; set; } = string.Empty;

    public ReservationStatus Status { get; set; } = ReservationStatus.RESERVED;

    public DateTime? ReservedAt { get; set; }

    public DateTime? ConsumedAt { get; set; }

    public DateTime? ReleasedAt { get; set; }

    [ForeignKey(nameof(OrderItemId))]
    public OrderItem OrderItem { get; set; } = null!;

    [ForeignKey(nameof(StationInventoryId))]
    public StationInventory StationInventory { get; set; } = null!;

    [ForeignKey(nameof(IngredientId))]
    public Ingredient Ingredient { get; set; } = null!;
}
