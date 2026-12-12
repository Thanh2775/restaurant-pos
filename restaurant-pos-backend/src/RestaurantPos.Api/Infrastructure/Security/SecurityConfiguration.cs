using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;
using RestaurantPos.Api.Shared.DTOs;

namespace RestaurantPos.Api.Infrastructure.Security;

public static class SecurityConfiguration
{
    public static IServiceCollection AddSecurityConfiguration(
        this IServiceCollection services,
        IConfiguration configuration
    )
    {
        var jwt = configuration.GetSection("Jwt");

        var secret = jwt["SecretKey"]
            ?? throw new InvalidOperationException("Missing 'Jwt:SecretKey'.");

        var secretKey = Encoding.UTF8.GetBytes(secret);

        services
            .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters()
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,

                    ValidIssuer = jwt["Issuer"],
                    ValidAudience = jwt["Audience"],

                    IssuerSigningKey = new SymmetricSecurityKey(secretKey),

                    ValidAlgorithms = [SecurityAlgorithms.HmacSha512],

                    RoleClaimType = ClaimTypes.Role,
                    NameClaimType = ClaimTypes.NameIdentifier,

                    ClockSkew = TimeSpan.Zero,
                };

                // Cấu hnh 401,403
                options.Events = new JwtBearerEvents
                {
                    OnChallenge = async context =>
                    {
                        context.HandleResponse();
                        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                        context.Response.ContentType = "application/json";

                        var response = new ApiResponse<string>
                        {
                            Code = 401,
                            Message = "Bạn chưa xác thực hoặc phiên đăng nhập đã hết hạn.",
                            Result = null,
                        };
                        await context.Response.WriteAsJsonAsync(response);
                    },
                    OnForbidden = async context =>
                    {
                        context.Response.StatusCode = StatusCodes.Status403Forbidden;
                        context.Response.ContentType = "application/json";

                        var response = new ApiResponse<string>
                        {
                            Code = 403,
                            Message = "Bạn không có quyền thực hiện thao tác này.",
                            Result = null,
                        };
                        await context.Response.WriteAsJsonAsync(response);
                    },
                    OnMessageReceived = context =>
                    {
                        var accessToken = context.Request.Query["access_token"];

                        if (
                            !string.IsNullOrEmpty(accessToken)
                            && context.HttpContext.Request.Path.StartsWithSegments("/hubs")
                        )
                        {
                            context.Token = accessToken;
                        }

                        return Task.CompletedTask;
                    },
                };
            });

        services.AddAuthorization(options =>
        {
            // Mặc định mọi endpoint đều yêu cầu đăng nhập.
            options.FallbackPolicy = new AuthorizationPolicyBuilder()
                .RequireAuthenticatedUser()
                .Build();
        });

        return services;
    }
}
