using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Billing.Entities;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class BillItemConfiguration : IEntityTypeConfiguration<BillItem>
{
    public void Configure(EntityTypeBuilder<BillItem> builder)
    {
        builder.HasIndex(bi => new { bi.BillId, bi.OrderItemId }).IsUnique();
    }
}
