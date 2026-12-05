using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Billing.Entities;
using RestaurantPos.Api.Modules.Billing.Enum;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class PaymentConfiguration : IEntityTypeConfiguration<Payment>
{
    public void Configure(EntityTypeBuilder<Payment> builder)
    {
        builder.HasIndex(p => p.IdempotencyKey).IsUnique();

        builder
            .Property(p => p.Method)
            .HasConversion<string>()
            .HasMaxLength(20)
            .HasDefaultValue(PaymentMethod.CASH);

        builder
            .Property(p => p.Status)
            .HasConversion<string>()
            .HasMaxLength(20)
            .HasDefaultValue(PaymentStatus.PAID);

        builder.Property(p => p.ChangeAmount).HasDefaultValue(0m);

        builder.Property(p => p.ConfirmedAt).HasDefaultValueSql("NOW()");
    }
}
