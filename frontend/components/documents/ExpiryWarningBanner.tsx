import React from 'react';
import { AlertTriangle, Clock } from 'lucide-react';

interface ExpiryWarningBannerProps {
  expiringCount: number;
  expiredCount?: number;
}

export default function ExpiryWarningBanner({
  expiringCount,
  expiredCount = 0,
}: ExpiryWarningBannerProps) {
  if (expiringCount === 0 && expiredCount === 0) return null;

  const isCritical = expiredCount > 0;

  return (
    <div
      className={`p-4 rounded-xl border flex items-start gap-3.5 ${
        isCritical
          ? 'bg-rose-50 border-rose-200 text-rose-900'
          : 'bg-amber-50 border-amber-200 text-amber-900'
      }`}
    >
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
          isCritical ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'
        }`}
      >
        {isCritical ? <AlertTriangle size={18} /> : <Clock size={18} />}
      </div>

      <div className="flex-1 text-xs">
        <h4 className="font-bold text-sm">
          {isCritical ? 'Critical Compliance Warning' : 'Action Required: Documents Expiring Soon'}
        </h4>
        <p className="mt-0.5 text-xs opacity-90">
          {isCritical
            ? `Candidate has ${expiredCount} expired document(s) and ${expiringCount} expiring within 30 days. Immediate upload or renewal required to maintain placement eligibility.`
            : `Candidate has ${expiringCount} document(s) expiring within the next 30 days. Request updated documentation prior to expiry.`}
        </p>
      </div>
    </div>
  );
}
