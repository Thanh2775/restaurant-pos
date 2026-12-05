using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using RestaurantPos.Api.Modules.Orders.Entities;

namespace RestaurantPos.Api.Modules.Billing.Entities;

[Table("bill_items")]
public class BillItem
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    public long BillId { get; set; }

    public long OrderItemId { get; set; }

    [Column(TypeName = "numeric(10,2)")]
    public decimal Quantity { get; set; }

    [Column(TypeName = "numeric(12,2)")]
    public decimal UnitPriceSnapshot { get; set; }

    [Column(TypeName = "numeric(12,2)")]
    public decimal LineTotal { get; set; }

    [ForeignKey(nameof(BillId))]
    public Bill Bill { get; set; } = null!;

    [ForeignKey(nameof(OrderItemId))]
    public OrderItem OrderItem { get; set; } = null!;
}
