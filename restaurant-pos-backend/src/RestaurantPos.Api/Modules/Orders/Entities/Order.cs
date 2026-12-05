using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using RestaurantPos.Api.Modules.Orders.Enum;
using RestaurantPos.Api.Modules.Tables.Entities;

namespace RestaurantPos.Api.Modules.Orders.Entities;

[Table("orders")]
public class Order
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    public long DiningSessionId { get; set; }

    public long SourceTableId { get; set; }

    [Required]
    [MaxLength(40)]
    public string OrderNumber { get; set; } = string.Empty;

    public Guid IdempotencyKey { get; set; }

    public OrderStatus Status { get; set; } = OrderStatus.SUBMITTED;

    [MaxLength(500)]
    public string? CustomerNote { get; set; }

    public DateTime SubmittedAt { get; set; }

    public DateTime UpdatedAt { get; set; }

    [ForeignKey(nameof(DiningSessionId))]
    public DiningSession DiningSession { get; set; } = null!;

    [ForeignKey(nameof(SourceTableId))]
    public RestaurantTable SourceTable { get; set; } = null!;

    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
}
