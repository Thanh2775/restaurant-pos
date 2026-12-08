using System.Security.Cryptography;
using System.Text;
using RestaurantPos.Api.Modules.Auth.Exceptions;
using RestaurantPos.Api.Shared.Exceptions;
using StackExchange.Redis;

namespace RestaurantPos.Api.Modules.Auth.Services;

public class SessionService(IConnectionMultiplexer redis, IConfiguration configuration)
{
    private readonly IDatabase _database = redis.GetDatabase();
    private readonly TimeSpan _lifetime = TimeSpan.FromDays(
        double.Parse(configuration["Jwt:RefreshTokenExpirationDays"] ?? "7")
    );

    public async Task<string> CreateAsync(long userId)
    {
        var token = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));
        await _database.StringSetAsync(Key(token), userId.ToString(), _lifetime);
        return token;
    }

    public async Task<long> RotateAsync(string token)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            throw new AppException(AuthErrorCodes.INVALID_REFRESH_TOKEN);
        }

        var value = await _database.StringGetDeleteAsync(Key(token));

        if (!long.TryParse(value.ToString(), out var userId))
        {
            throw new AppException(AuthErrorCodes.INVALID_REFRESH_TOKEN);
        }

        return userId;
    }

    public Task RevokeAsync(string token)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            return Task.CompletedTask;
        }

        return _database.KeyDeleteAsync(Key(token));
    }

    private static string Key(string token)
    {
        var hash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
        return $"RestaurantPos:refresh:{hash}";
    }
}
