using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace RestaurantPos.Api.Modules.Roles.Entities;

[Table("role_permissions")]
[PrimaryKey(nameof(RoleId), nameof(PermissionId))]
public class RolePermission
{
    public long RoleId { get; set; }

    public long PermissionId { get; set; }

    [ForeignKey(nameof(RoleId))]
    public Role Role { get; set; } = null!;

    [ForeignKey(nameof(PermissionId))]
    public Permission Permission { get; set; } = null!;
}
