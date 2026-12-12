using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Users.Entities;
using RestaurantPos.Api.Modules.Users.Enum;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        // Unique indexes
        builder.HasIndex(u => u.Email).IsUnique();

        // Enum conversions
        builder
            .Property(u => u.Status)
            .HasConversion<string>()
            .HasMaxLength(20)
            .IsRequired()
            .HasDefaultValue(StaffStatus.ACTIVE);

        builder
            .Property(u => u.KitchenStation)
            .HasConversion<string>()
            .HasMaxLength(30)
            .IsRequired(false);

        builder.Property(u => u.IsDeleted).IsRequired().HasDefaultValue(false);

        builder.Property(u => u.CreatedAt).HasDefaultValueSql("NOW()");

        builder.Property(u => u.UpdatedAt).HasDefaultValueSql("NOW()");
    }
}
