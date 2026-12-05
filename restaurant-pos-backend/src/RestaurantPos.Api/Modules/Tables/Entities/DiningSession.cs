using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using RestaurantPos.Api.Modules.Billing.Entities;
using RestaurantPos.Api.Modules.Tables.Enum;
using RestaurantPos.Api.Modules.Users.Entities;
using StackExchange.Redis;

namespace RestaurantPos.Api.Modules.Tables.Entities;

[Table("dining_sessions")]
public class DiningSession
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    [Required]
    [MaxLength(40)]
    public string SessionCode { get; set; } = string.Empty;

    public DiningSessionStatus Status { get; set; } = DiningSessionStatus.OPEN;

    public DateTime OpenedAt { get; set; }

    public DateTime? ClosedAt { get; set; }

    public long? ClosedByUserId { get; set; }

    public long? MergedIntoSessionId { get; set; }

    [ForeignKey(nameof(ClosedByUserId))]
    public User? ClosedByUser { get; set; }

    [ForeignKey(nameof(MergedIntoSessionId))]
    public DiningSession? MergedIntoSession { get; set; }

    public ICollection<RestaurantTable> Tables { get; set; } = new List<RestaurantTable>();

    public ICollection<Order> Orders { get; set; } = new List<Order>();

    public ICollection<Bill> Bills { get; set; } = new List<Bill>();
}
