namespace RestaurantPos.Api.Modules.Users.DTOs;

public class CreateUserRequest
{
    public string? Email { get; set; }

    public string Password { get; set; } = string.Empty;

    public string FullName { get; set; } = string.Empty;

    public string? Phone { get; set; }
}
