import { Users, UserX, UserCheck, Briefcase } from 'lucide-react';

export default function UserStatsCards({ stats, isLoading }) {
  const cards = [
    {
      title: 'Tổng người dùng',
      value: stats?.totalUsers ?? 0,
      subtitle: 'Tài khoản hiện có trong hệ thống',
      icon: Users,
      iconBg: 'bg-orange-50 text-orange-600',
    },
    {
      title: 'Người đã xóa',
      value: stats?.deletedUsers ?? 0,
      subtitle: 'Tài khoản đã xóa khỏi danh sách',
      icon: UserX,
      iconBg: 'bg-red-50 text-red-600',
    },
    {
      title: 'Khách hàng (CUSTOMER)',
      value: stats?.customerUsers ?? 0,
      subtitle: 'Tài khoản khách hàng',
      icon: UserCheck,
      iconBg: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Nhân viên hệ thống',
      value: stats?.staffUsers ?? 0,
      subtitle: 'Quản trị, quản lý, thu ngân & bếp',
      icon: Briefcase,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">{card.title}</p>
              {isLoading ? (
                <div className="h-7 w-16 bg-slate-100 rounded-lg animate-pulse mt-2" />
              ) : (
                <p className="text-2xl font-bold text-slate-900 mt-1.5">
                  {Number(card.value).toLocaleString('vi-VN')}
                </p>
              )}
              <p className="text-[11px] text-slate-400 mt-1.5 truncate">{card.subtitle}</p>
            </div>

            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}
            >
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
