using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Orders.Entities;
using RestaurantPos.Api.Modules.Orders.Enum;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class OrderItemConfiguration : IEntityTypeConfiguration<OrderItem>
{
    public void Configure(EntityTypeBuilder<OrderItem> builder)
    {
        builder.HasIndex(oi => new
        {
            oi.KitchenStation,
            oi.Status,
            oi.SubmittedAt,
        });

        builder.HasIndex(oi => oi.OrderId);

        builder.Property(oi => oi.KitchenStation).HasConversion<string>().HasMaxLength(30);

        builder
            .Property(oi => oi.Status)
            .HasConversion<string>()
            .HasMaxLength(20)
            .HasDefaultValue(OrderItemStatus.QUEUED);

        builder.Property(oi => oi.SubmittedAt).HasDefaultValueSql("NOW()");
    }
}
