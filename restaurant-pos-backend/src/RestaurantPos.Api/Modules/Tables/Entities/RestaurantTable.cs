using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using RestaurantPos.Api.Modules.Tables.Enum;
using StackExchange.Redis;

namespace RestaurantPos.Api.Modules.Tables.Entities;

[Table("restaurant_tables")]
public class RestaurantTable
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    public DiningAreaType Area { get; set; }

    [Required]
    [MaxLength(30)]
    public string TableCode { get; set; } = string.Empty;

    [Required]
    [MaxLength(80)]
    public string DisplayName { get; set; } = string.Empty;

    public int? Capacity { get; set; }

    public Guid QrToken { get; set; }

    public TableStatus Status { get; set; } = TableStatus.ACTIVE;

    public long? CurrentSessionId { get; set; }

    public DateTime CreatedAt { get; set; }

    [ForeignKey(nameof(CurrentSessionId))]
    public DiningSession? CurrentSession { get; set; }

    public ICollection<Order> Orders { get; set; } = new List<Order>();
}
