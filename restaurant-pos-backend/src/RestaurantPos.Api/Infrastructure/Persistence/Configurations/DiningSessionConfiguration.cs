using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Tables.Entities;
using RestaurantPos.Api.Modules.Tables.Enum;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class DiningSessionConfiguration : IEntityTypeConfiguration<DiningSession>
{
    public void Configure(EntityTypeBuilder<DiningSession> builder)
    {
        builder.HasIndex(ds => ds.SessionCode).IsUnique();

        builder
            .Property(ds => ds.Status)
            .HasConversion<string>()
            .HasMaxLength(20)
            .HasDefaultValue(DiningSessionStatus.OPEN);

        builder.Property(ds => ds.OpenedAt).HasDefaultValueSql("NOW()");
    }
}
