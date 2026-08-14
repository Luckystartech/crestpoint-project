'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { createCandidate } from '@/repository/candidates';
import type { Candidate } from '@/types';
import Button from '@/components/ui/Button';

interface AddCandidateFormProps {
  onSuccess: (candidate: Candidate) => void;
  onCancel: () => void;
}

export default function AddCandidateForm({ onSuccess, onCancel }: AddCandidateFormProps) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roleAppliedFor, setRoleAppliedFor] = useState('Senior Nurse');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !roleAppliedFor) {
      setError('Please provide candidate name, email, and target role.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const created = await createCandidate({
        name,
        email,
        phone: phone || undefined,
        role_applied_for: roleAppliedFor,
      });
      onSuccess(created);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to create candidate.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 text-xs bg-rose-50 text-rose-700 rounded-lg border border-rose-200">
          {error}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
          Full Name <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Sarah Jenkins"
          className="w-full px-3 py-2 text-sm bg-white border border-card-border rounded-lg focus:outline-none focus:ring-2 focus:ring-sidebar-active-text/20 focus:border-sidebar-active-text"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
          Email Address <span className="text-rose-500">*</span>
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="e.g. s.jenkins@example.com"
          className="w-full px-3 py-2 text-sm bg-white border border-card-border rounded-lg focus:outline-none focus:ring-2 focus:ring-sidebar-active-text/20 focus:border-sidebar-active-text"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
          Phone Number
        </label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="e.g. +44 7700 900077"
          className="w-full px-3 py-2 text-sm bg-white border border-card-border rounded-lg focus:outline-none focus:ring-2 focus:ring-sidebar-active-text/20 focus:border-sidebar-active-text"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
          Role Applied For <span className="text-rose-500">*</span>
        </label>
        <select
          value={roleAppliedFor}
          onChange={(e) => setRoleAppliedFor(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-card-border rounded-lg focus:outline-none focus:ring-2 focus:ring-sidebar-active-text/20 focus:border-sidebar-active-text"
        >
          <option value="Senior Nurse">Senior Nurse</option>
          <option value="Registered Nurse">Registered Nurse</option>
          <option value="Care Assistant">Care Assistant</option>
          <option value="Support Worker">Support Worker</option>
          <option value="Phlebotomist">Phlebotomist</option>
          <option value="Healthcare Assistant">Healthcare Assistant</option>
        </select>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-card-border">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="sm" isLoading={loading}>
          Create Candidate
        </Button>
      </div>
    </form>
  );
}
