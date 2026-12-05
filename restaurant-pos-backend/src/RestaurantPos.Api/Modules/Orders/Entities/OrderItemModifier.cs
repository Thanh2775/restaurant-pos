using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using RestaurantPos.Api.Modules.Menu.Entities;

namespace RestaurantPos.Api.Modules.Orders.Entities;

[Table("order_item_modifiers")]
public class OrderItemModifier
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    public long OrderItemId { get; set; }

    public long? ModifierOptionId { get; set; }

    [Required]
    [MaxLength(120)]
    public string OptionNameSnapshot { get; set; } = string.Empty;

    [Column(TypeName = "numeric(12,2)")]
    public decimal AdditionalPriceSnapshot { get; set; }

    public int Quantity { get; set; } = 1;

    [ForeignKey(nameof(OrderItemId))]
    public OrderItem OrderItem { get; set; } = null!;

    [ForeignKey(nameof(ModifierOptionId))]
    public ModifierOption? ModifierOption { get; set; }
}
