using Microsoft.EntityFrameworkCore;
using RestaurantPos.Api.Modules.Billing.Entities;
using RestaurantPos.Api.Modules.Inventory.Entities;
using RestaurantPos.Api.Modules.Menu.Entities;
using RestaurantPos.Api.Modules.Orders.Entities;
using RestaurantPos.Api.Modules.Roles.Entities;
using RestaurantPos.Api.Modules.Tables.Entities;
using RestaurantPos.Api.Modules.Users.Entities;

namespace RestaurantPos.Api.Infrastructure.Persistence;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options) { }

    // Users
    public DbSet<User> Users => Set<User>();

    // Roles
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Permission> Permissions => Set<Permission>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<RolePermission> RolePermissions => Set<RolePermission>();

    // Tables
    public DbSet<DiningSession> DiningSessions => Set<DiningSession>();
    public DbSet<RestaurantTable> RestaurantTables => Set<RestaurantTable>();

    // Menu
    public DbSet<MenuCategory> MenuCategories => Set<MenuCategory>();
    public DbSet<MenuItem> MenuItems => Set<MenuItem>();
    public DbSet<MenuItemModifierGroup> MenuItemModifierGroups => Set<MenuItemModifierGroup>();
    public DbSet<ModifierOption> ModifierOptions => Set<ModifierOption>();

    // Inventory
    public DbSet<Ingredient> Ingredients => Set<Ingredient>();
    public DbSet<StationInventory> StationInventories => Set<StationInventory>();
    public DbSet<MenuItemIngredient> MenuItemIngredients => Set<MenuItemIngredient>();
    public DbSet<OrderItemIngredient> OrderItemIngredients => Set<OrderItemIngredient>();

    // Orders
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<OrderItemModifier> OrderItemModifiers => Set<OrderItemModifier>();

    // Billing
    public DbSet<Bill> Bills => Set<Bill>();
    public DbSet<BillItem> BillItems => Set<BillItem>();
    public DbSet<Payment> Payments => Set<Payment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }
}
