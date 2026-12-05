using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Orders.Entities;
using RestaurantPos.Api.Modules.Orders.Enum;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.HasIndex(o => o.OrderNumber).IsUnique();

        builder.HasIndex(o => o.IdempotencyKey).IsUnique();

        builder
            .Property(o => o.Status)
            .HasConversion<string>()
            .HasMaxLength(30)
            .HasDefaultValue(OrderStatus.SUBMITTED);

        builder.Property(o => o.SubmittedAt).HasDefaultValueSql("NOW()");

        builder.Property(o => o.UpdatedAt).HasDefaultValueSql("NOW()");
    }
}
