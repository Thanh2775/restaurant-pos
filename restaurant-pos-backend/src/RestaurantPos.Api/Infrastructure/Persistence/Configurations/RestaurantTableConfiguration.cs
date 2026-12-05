using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Tables.Entities;
using RestaurantPos.Api.Modules.Tables.Enum;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class RestaurantTableConfiguration : IEntityTypeConfiguration<RestaurantTable>
{
    public void Configure(EntityTypeBuilder<RestaurantTable> builder)
    {
        builder.HasIndex(t => t.TableCode).IsUnique();

        builder.HasIndex(t => t.QrToken).IsUnique();

        builder.Property(t => t.Area).HasConversion<string>().HasMaxLength(30).IsRequired();

        builder
            .Property(t => t.Status)
            .HasConversion<string>()
            .HasMaxLength(20)
            .HasDefaultValue(TableStatus.ACTIVE);

        builder.Property(t => t.CreatedAt).HasDefaultValueSql("NOW()");
    }
}
