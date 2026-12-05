using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Inventory.Entities;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class MenuItemIngredientConfiguration : IEntityTypeConfiguration<MenuItemIngredient>
{
    public void Configure(EntityTypeBuilder<MenuItemIngredient> builder)
    {
        builder.HasIndex(mii => new { mii.MenuItemId, mii.IngredientId }).IsUnique();
    }
}
