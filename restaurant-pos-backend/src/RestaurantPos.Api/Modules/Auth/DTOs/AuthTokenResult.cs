namespace RestaurantPos.Api.Modules.Auth.DTOs;

public class AuthTokenResult
{
    public string AccessToken { get; set; } = string.Empty;
    public string RefreshToken { get; set; } = string.Empty;
}
