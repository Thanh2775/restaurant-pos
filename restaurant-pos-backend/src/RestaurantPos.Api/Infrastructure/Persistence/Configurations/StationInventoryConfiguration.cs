using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Inventory.Entities;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class StationInventoryConfiguration : IEntityTypeConfiguration<StationInventory>
{
    public void Configure(EntityTypeBuilder<StationInventory> builder)
    {
        builder.HasIndex(si => new { si.KitchenStation, si.IngredientId }).IsUnique();

        builder.Property(si => si.KitchenStation).HasConversion<string>().HasMaxLength(30);

        builder.Property(si => si.QuantityOnHand).HasDefaultValue(0m);

        builder.Property(si => si.QuantityReserved).HasDefaultValue(0m);

        builder.Property(si => si.MinimumQuantity).HasDefaultValue(0m);

        builder.Property(si => si.UpdatedAt).HasDefaultValueSql("NOW()");
    }
}
