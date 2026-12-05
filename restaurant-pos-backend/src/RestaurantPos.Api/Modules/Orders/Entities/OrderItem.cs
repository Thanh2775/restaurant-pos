using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using RestaurantPos.Api.Modules.Billing.Entities;
using RestaurantPos.Api.Modules.Inventory.Entities;
using RestaurantPos.Api.Modules.Menu.Entities;
using RestaurantPos.Api.Modules.Orders.Enum;
using RestaurantPos.Api.Shared.Enums;

namespace RestaurantPos.Api.Modules.Orders.Entities;

[Table("order_items")]
public class OrderItem
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    public long OrderId { get; set; }

    public long MenuItemId { get; set; }

    public KitchenStationType KitchenStation { get; set; }

    [Required]
    [MaxLength(180)]
    public string ItemNameSnapshot { get; set; } = string.Empty;

    [Column(TypeName = "numeric(12,2)")]
    public decimal BasePriceSnapshot { get; set; }

    public int Quantity { get; set; }

    [MaxLength(500)]
    public string? Note { get; set; }

    public OrderItemStatus Status { get; set; } = OrderItemStatus.QUEUED;

    public DateTime SubmittedAt { get; set; }

    public DateTime? StartedAt { get; set; }

    public DateTime? CompletedAt { get; set; }

    public DateTime? CancelledAt { get; set; }

    [ForeignKey(nameof(OrderId))]
    public Order Order { get; set; } = null!;

    [ForeignKey(nameof(MenuItemId))]
    public MenuItem MenuItem { get; set; } = null!;

    public ICollection<OrderItemModifier> Modifiers { get; set; } = new List<OrderItemModifier>();

    public ICollection<OrderItemIngredient> Ingredients { get; set; } =
        new List<OrderItemIngredient>();

    public ICollection<BillItem> BillItems { get; set; } = new List<BillItem>();
}
