namespace RestaurantPos.Api.Modules.Users.DTOs;

public class UserStatsResponse
{
    public long TotalUsers { get; set; }
    public long DeletedUsers { get; set; }
    public long CustomerUsers { get; set; }
    public long StaffUsers { get; set; }
}
