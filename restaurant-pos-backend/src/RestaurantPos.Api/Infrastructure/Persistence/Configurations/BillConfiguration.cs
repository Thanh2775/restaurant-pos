using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Billing.Entities;
using RestaurantPos.Api.Modules.Billing.Enum;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class BillConfiguration : IEntityTypeConfiguration<Bill>
{
    public void Configure(EntityTypeBuilder<Bill> builder)
    {
        builder.HasIndex(b => b.BillNumber).IsUnique();

        builder
            .Property(b => b.Status)
            .HasConversion<string>()
            .HasMaxLength(20)
            .HasDefaultValue(BillStatus.PENDING);

        builder.Property(b => b.Subtotal).HasDefaultValue(0m);

        builder.Property(b => b.TotalAmount).HasDefaultValue(0m);

        builder.Property(b => b.CreatedAt).HasDefaultValueSql("NOW()");
    }
}
