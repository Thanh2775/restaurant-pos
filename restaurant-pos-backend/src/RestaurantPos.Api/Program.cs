using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using RestaurantPos.Api.Infrastructure.Persistence;
using RestaurantPos.Api.Infrastructure.Security;
using RestaurantPos.Api.Modules.Auth.Services;
using RestaurantPos.Api.Modules.Menu.Repositories;
using RestaurantPos.Api.Modules.Menu.Services;
using RestaurantPos.Api.Modules.Roles.Repositories;
using RestaurantPos.Api.Modules.Roles.Services;
using RestaurantPos.Api.Modules.Users.Repositories;
using RestaurantPos.Api.Modules.Users.Services;
using RestaurantPos.Api.Shared.Exceptions;
using RestaurantPos.Api.Shared.Settings;
using Scalar.AspNetCore;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);

// 1. Controllers và OpenAPI
builder
    .Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });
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

// 5. JWT Authentication Security
builder.Services.AddSecurityConfiguration(builder.Configuration);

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
builder.Services.AddScoped<RoleRepository>();
builder.Services.AddScoped<RoleService>();
builder.Services.AddScoped<UserRepository>();
builder.Services.AddScoped<UserService>();
builder.Services.AddScoped<CategoryRepository>();
builder.Services.AddScoped<CategoryService>();
builder.Services.AddScoped<MenuItemRepository>();
builder.Services.AddScoped<MenuItemService>();
builder.Services.AddScoped<ModifierRepository>();
builder.Services.AddScoped<ModifierService>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<JwtService>();
builder.Services.AddScoped<SessionService>();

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
