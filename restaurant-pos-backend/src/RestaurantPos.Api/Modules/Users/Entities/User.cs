using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using RestaurantPos.Api.Modules.Billing.Entities;
using RestaurantPos.Api.Modules.Roles.Entities;
using RestaurantPos.Api.Modules.Users.Enum;
using RestaurantPos.Api.Shared.Enums;

namespace RestaurantPos.Api.Modules.Users.Entities;

[Table("users")]
public class User
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    [Required]
    [MaxLength(80)]
    public string Username { get; set; } = string.Empty;

    [MaxLength(255)]
    public string? Email { get; set; }

    [Required]
    [MaxLength(255)]
    public string PasswordHash { get; set; } = string.Empty;

    [Required]
    [MaxLength(160)]
    public string FullName { get; set; } = string.Empty;

    [MaxLength(30)]
    public string? Phone { get; set; }

    public StaffStatus Status { get; set; } = StaffStatus.ACTIVE;

    public KitchenStationType? KitchenStation { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }

    public ICollection<UserRole> UserRoles { get; set; } = new List<UserRole>();

    public ICollection<Bill> CreatedBills { get; set; } = new List<Bill>();

    public ICollection<Payment> ConfirmedPayments { get; set; } = new List<Payment>();
}
