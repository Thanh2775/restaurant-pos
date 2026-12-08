namespace RestaurantPos.Api.Modules.Auth.DTOs;

public class CurrentUserResponse
{
    public long Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string[] Roles { get; set; } = [];
}
