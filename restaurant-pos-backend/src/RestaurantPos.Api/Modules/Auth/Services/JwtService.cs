using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using RestaurantPos.Api.Modules.Users.Entities;

namespace RestaurantPos.Api.Modules.Auth.Services;

public class JwtService(IConfiguration configuration)
{
    public string CreateAccessToken(User user)
    {
        var jwt = configuration.GetSection("Jwt");
        var key = jwt["SecretKey"]
            ?? throw new InvalidOperationException("Missing 'Jwt:SecretKey'.");
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email!),
        };
        claims.AddRange(
            user.UserRoles.Select(userRole => new Claim(ClaimTypes.Role, userRole.Role.Code))
        );

        var token = new JwtSecurityToken(
            jwt["Issuer"],
            jwt["Audience"],
            claims,
            expires: DateTime.UtcNow.AddMinutes(
                double.Parse(jwt["AccessTokenExpirationMinutes"] ?? "60")
            ),
            signingCredentials: new SigningCredentials(
                new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
                SecurityAlgorithms.HmacSha512
            )
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
