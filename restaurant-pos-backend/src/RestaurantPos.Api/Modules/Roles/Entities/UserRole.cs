using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;
using RestaurantPos.Api.Modules.Users.Entities;

namespace RestaurantPos.Api.Modules.Roles.Entities;

[Table("user_roles")]
[PrimaryKey(nameof(UserId), nameof(RoleId))]
public class UserRole
{
    public long UserId { get; set; }

    public long RoleId { get; set; }

    public DateTime AssignedAt { get; set; }

    [ForeignKey(nameof(UserId))]
    public User User { get; set; } = null!;

    [ForeignKey(nameof(RoleId))]
    public Role Role { get; set; } = null!;
}
