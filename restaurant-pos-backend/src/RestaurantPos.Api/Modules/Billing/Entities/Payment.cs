using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using RestaurantPos.Api.Modules.Billing.Enum;
using RestaurantPos.Api.Modules.Users.Entities;

namespace RestaurantPos.Api.Modules.Billing.Entities;

[Table("payments")]
public class Payment
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    public long BillId { get; set; }

    public Guid IdempotencyKey { get; set; }

    public PaymentMethod Method { get; set; } = PaymentMethod.CASH;

    public PaymentStatus Status { get; set; } = PaymentStatus.PAID;

    [Column(TypeName = "numeric(12,2)")]
    public decimal Amount { get; set; }

    [Column(TypeName = "numeric(12,2)")]
    public decimal CashReceived { get; set; }

    [Column(TypeName = "numeric(12,2)")]
    public decimal ChangeAmount { get; set; }

    public long ConfirmedByUserId { get; set; }

    public DateTime ConfirmedAt { get; set; }

    [ForeignKey(nameof(BillId))]
    public Bill Bill { get; set; } = null!;

    [ForeignKey(nameof(ConfirmedByUserId))]
    public User ConfirmedByUser { get; set; } = null!;
}
