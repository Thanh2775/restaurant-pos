namespace RestaurantPos.Api.Modules.Auth.DTOs;

public class LoginResponse
{
    public string Email { get; set; } = string.Empty;
    public string AccessToken { get; set; } = string.Empty;
}
