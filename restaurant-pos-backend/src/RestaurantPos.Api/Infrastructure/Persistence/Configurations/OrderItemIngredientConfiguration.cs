using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Inventory.Entities;
using RestaurantPos.Api.Modules.Inventory.Enum;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class OrderItemIngredientConfiguration : IEntityTypeConfiguration<OrderItemIngredient>
{
    public void Configure(EntityTypeBuilder<OrderItemIngredient> builder)
    {
        builder.HasIndex(oii => new { oii.OrderItemId, oii.IngredientId }).IsUnique();

        builder
            .Property(oii => oii.Status)
            .HasConversion<string>()
            .HasMaxLength(20)
            .HasDefaultValue(ReservationStatus.RESERVED);
    }
}
