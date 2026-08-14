import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  trend?: string;
  icon: LucideIcon;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}

const VARIANT_STYLES = {
  default: {
    iconBg: 'bg-gray-100 text-gray-700',
    valColor: 'text-text-primary',
  },
  success: {
    iconBg: 'bg-emerald-50 text-emerald-600',
    valColor: 'text-text-primary',
  },
  warning: {
    iconBg: 'bg-amber-50 text-amber-600',
    valColor: 'text-text-primary',
  },
  danger: {
    iconBg: 'bg-rose-50 text-rose-600',
    valColor: 'text-rose-600',
  },
};

export default function StatCard({
  title,
  value,
  subtitle,
  trend,
  icon: Icon,
  variant = 'default',
}: StatCardProps) {
  const styles = VARIANT_STYLES[variant];

  return (
    <div className="bg-white p-5 rounded-xl border border-card-border shadow-xs flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
          {title}
        </span>
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${styles.iconBg}`}>
          <Icon size={18} />
        </div>
      </div>

      <div className="mt-4">
        <div className={`text-2xl font-bold ${styles.valColor}`}>{value}</div>
        {(subtitle || trend) && (
          <div className="mt-1 flex items-center gap-1.5 text-xs text-text-muted">
            {trend && <span className="font-medium text-emerald-600">{trend}</span>}
            {subtitle && <span>{subtitle}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
