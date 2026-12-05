'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

interface AdminLoginFormProps {
  isLoggedIn: boolean;
  isMock: boolean;
}

export function AdminLoginForm({ isLoggedIn, isMock }: AdminLoginFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [label, setLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          label: label.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || '登录失败');
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError('网络请求失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  if (isLoggedIn && !isMock) {
    return (
      <div className="space-y-3">
        <div className="rounded-lg border border-[#D6E6F8] bg-[#EEF5FD] p-3.5 text-[13px] text-[#003F88]">
          已通过管理员身份验证，可直接前往后台审核工作台。
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => router.push('/admin')}
            className="h-9 flex-1 rounded-lg bg-[#003F88] text-[13.5px] font-medium text-white hover:bg-[#00326D]"
          >
            进入审核管理端
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleLogout}
            className="h-9 rounded-lg border border-[#D5DCE4] bg-white px-4 text-[13px] text-[#424D5C] hover:bg-[#F7F9FB]"
          >
            退出登录
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block space-y-1.5 text-[13px]">
        <span className="font-medium text-[#16202C]">审核员昵称（选填）</span>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="如：审核员A（留空默认审核管理员）"
          className="h-9 w-full rounded-lg border border-[#D5DCE4] px-3 text-[13.5px] outline-none focus:border-[#0B5CAD]"
        />
      </label>

      <label className="block space-y-1.5 text-[13px]">
        <span className="font-medium text-[#16202C]">管理员口令 *</span>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="请输入后台管理员口令"
          className="h-9 w-full rounded-lg border border-[#D5DCE4] px-3 text-[13.5px] outline-none focus:border-[#0B5CAD]"
        />
      </label>

      {error && (
        <div className="rounded-lg border border-[#F5C2C0] bg-[#FCECEB] px-3 py-2 text-[12.5px] text-[#B42318]">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="h-10 w-full rounded-lg bg-[#003F88] text-[13.5px] font-medium text-white hover:bg-[#00326D] disabled:opacity-60"
      >
        {loading ? '正在验证...' : '登录审核管理端'}
      </button>
    </form>
  );
}
