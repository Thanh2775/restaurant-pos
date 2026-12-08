using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using RestaurantPos.Api.Infrastructure.Persistence;
using RestaurantPos.Api.Modules.Users.Repositories;
using RestaurantPos.Api.Modules.Users.Services;
using RestaurantPos.Api.Shared.Exceptions;
using RestaurantPos.Api.Shared.Settings;
using Scalar.AspNetCore;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);

// 1. Controllers và OpenAPI
builder.Services.AddControllers();
builder.Services.AddOpenApi();

// 2. Admin settings
builder.Services.Configure<AdminSettings>(builder.Configuration.GetSection("Admin"));

// 3. PostgreSQL + EF Core
var dbConnection = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Missing 'DefaultConnection'.");

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(dbConnection).UseSnakeCaseNamingConvention()
);

// 4. Redis
var redisConnection = builder.Configuration.GetConnectionString("Redis")
    ?? throw new InvalidOperationException("Missing 'Redis' connection string.");

builder.Services.AddSingleton<IConnectionMultiplexer>(_ =>
    ConnectionMultiplexer.Connect(redisConnection)
);

builder.Services.AddStackExchangeRedisCache(options =>
{
    options.Configuration = redisConnection;
    options.InstanceName = "RestaurantPos:";
});

// 5. JWT Authentication
var jwtSection = builder.Configuration.GetSection("Jwt");

var secretKey = Encoding.UTF8.GetBytes(
    jwtSection["SecretKey"] ?? throw new InvalidOperationException("Missing 'Jwt:SecretKey'.")
);

builder
    .Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSection["Issuer"],
            ValidAudience = jwtSection["Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(secretKey),
            ClockSkew = TimeSpan.Zero,
        };

        options.Events = new JwtBearerEvents
        {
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

builder.Services.AddAuthorization();

// 6. SignalR
builder.Services.AddSignalR();

// 7. CORS
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? ["http://localhost:5173"];

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod().AllowCredentials();
    });
});

// 8. Repositories và Services
builder.Services.AddScoped<UserRepository>();
builder.Services.AddScoped<UserService>();

// 9. Application initializer
builder.Services.AddScoped<ApplicationInit>();

// 10. Global exception handler
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

var app = builder.Build();

// 11. Global exception handling
app.UseExceptionHandler();

// 12. Database migration
DatabaseMigrator.Migrate(dbConnection);

// 13. Seed dữ liệu ban đầu
using (var scope = app.Services.CreateScope())
{
    var initializer = scope.ServiceProvider.GetRequiredService<ApplicationInit>();

    await initializer.SeedAdminAsync();
}

// 14. HTTP Request Pipeline
app.UseHttpsRedirection();

app.UseCors("FrontendPolicy");

app.UseAuthentication();
app.UseAuthorization();

// 15. Endpoints
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.MapControllers();

// Sau khi tạo KitchenHub:
// app.MapHub<KitchenHub>("/hubs/kitchen");

app.Run();
