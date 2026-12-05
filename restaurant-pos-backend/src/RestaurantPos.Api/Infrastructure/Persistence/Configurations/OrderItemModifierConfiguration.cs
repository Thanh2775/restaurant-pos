using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Orders.Entities;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class OrderItemModifierConfiguration : IEntityTypeConfiguration<OrderItemModifier>
{
    public void Configure(EntityTypeBuilder<OrderItemModifier> builder)
    {
        builder.Property(oim => oim.AdditionalPriceSnapshot).HasDefaultValue(0m);

        builder.Property(oim => oim.Quantity).HasDefaultValue(1);
    }
}
