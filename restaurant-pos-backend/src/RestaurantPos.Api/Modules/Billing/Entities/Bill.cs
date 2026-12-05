using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using RestaurantPos.Api.Modules.Billing.Enum;
using RestaurantPos.Api.Modules.Tables.Entities;
using RestaurantPos.Api.Modules.Users.Entities;

namespace RestaurantPos.Api.Modules.Billing.Entities;

[Table("bills")]
public class Bill
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    public long DiningSessionId { get; set; }

    [Required]
    [MaxLength(40)]
    public string BillNumber { get; set; } = string.Empty;

    public BillStatus Status { get; set; } = BillStatus.PENDING;

    [Column(TypeName = "numeric(12,2)")]
    public decimal Subtotal { get; set; }

    [Column(TypeName = "numeric(12,2)")]
    public decimal TotalAmount { get; set; }

    public long CreatedByUserId { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? PaidAt { get; set; }

    [ForeignKey(nameof(DiningSessionId))]
    public DiningSession DiningSession { get; set; } = null!;

    [ForeignKey(nameof(CreatedByUserId))]
    public User CreatedByUser { get; set; } = null!;

    public ICollection<BillItem> BillItems { get; set; } = new List<BillItem>();

    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
}
