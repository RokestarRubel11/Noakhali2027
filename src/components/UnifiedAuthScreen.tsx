import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext.tsx';
import { apiRequest, setAdminToken, setMemberToken } from '../lib/api.ts';
import type { AdminUserPublic, MemberPublic } from '../types.ts';
import { PortalAuthLayout } from './PortalAuthLayout.tsx';

interface UnifiedAuthScreenProps {
  onSuccess: (role: 'admin' | 'member') => void;
}

const REMEMBER_IDENTIFIER_KEY = 'hn_remember_login_id';

type UnifiedLoginResponse =
  | { role: 'admin'; token: string; admin: AdminUserPublic }
  | { role: 'member'; token: string; member: MemberPublic };

export function UnifiedAuthScreen({ onSuccess }: UnifiedAuthScreenProps) {
  const { lang, t } = useLanguage();
  const savedIdentifier = (() => {
    if (typeof window === 'undefined') return '';
    try {
      return window.localStorage.getItem(REMEMBER_IDENTIFIER_KEY) || '';
    } catch {
      return '';
    }
  })();

  const [authMode, setAuthMode] = useState<'login' | 'create'>('login');
  const [identifier, setIdentifier] = useState(savedIdentifier);
  const [password, setPassword] = useState(''); const [regName, setRegName] = useState(''); const [regPhone, setRegPhone] = useState('');
  const [rememberMe, setRememberMe] = useState(Boolean(savedIdentifier));
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier && !(authMode === 'create' && regPhone.trim())) {
      setError(
        lang === 'bn'
          ? 'অনুগ্রহ করে মোবাইল নম্বর, জিমেইল অথবা সদস্য আইডি লিখুন।'
          : 'Please enter your mobile number, Gmail address or Member ID.'
      );
      return;
    }
    if (!password) {
      setError(
        lang === 'bn' ? 'অনুগ্রহ করে পাসওয়ার্ড লিখুন।' : 'Please enter your password.'
      );
      return;
    }
    setLoading(true);
    try {
      if (authMode === 'create') {
        const cleanEmail = cleanIdentifier.toLowerCase();
        if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
          throw new Error(
            lang === 'bn'
              ? 'সঠিক জিমেইল (Gmail) ঠিকানা লিখুন।'
              : 'Please enter a valid Gmail address.'
          );
        }
        if (!regName.trim() || (!regPhone.trim() && !cleanEmail)) { throw new Error(lang === 'bn' ? 'নাম এবং Saudi/Bangladesh মোবাইল অথবা Gmail লিখুন।' : 'Enter your name and a Saudi/Bangladesh mobile or Gmail.'); } if (password.length < 6) {
          throw new Error(
            lang === 'bn'
              ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
              : 'Password must be at least 6 characters.'
          );
        }
        const res = await apiRequest<{
          pendingApproval?: boolean;
          token?: string;
          member: MemberPublic;
        }>('/api/auth/member/register', {
          method: 'POST',
          body: JSON.stringify({ email: cleanEmail, password, name: regName.trim(), phone: regPhone.trim() }),
        });

        try {
          if (rememberMe) {
            window.localStorage.setItem(REMEMBER_IDENTIFIER_KEY, cleanEmail || regPhone.trim());
          } else {
            window.localStorage.removeItem(REMEMBER_IDENTIFIER_KEY);
          }
        } catch {
          // ignore storage restrictions
        }

        if (res.pendingApproval || !res.token) {
          setAdminToken(null);
          setMemberToken(null);
          setAuthMode('login');
          setIdentifier(cleanEmail);
          setPassword('');
          setNotice(
            lang === 'bn'
              ? `আপনার আইডি (${res.member.memberId}) তৈরি হয়েছে। অ্যাডমিন অনুমোদন দিলে এই জিমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ করতে পারবেন।`
              : `Your Member ID (${res.member.memberId}) has been created. You can sign in once the Admin approves your ID.`
          );
          return;
        }

        setAdminToken(null);
        setMemberToken(res.token);
        onSuccess('member');
        return;
      }

      const res = await apiRequest<UnifiedLoginResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier: cleanIdentifier, password }),
      });

      try {
        if (rememberMe) {
          window.localStorage.setItem(REMEMBER_IDENTIFIER_KEY, cleanIdentifier);
        } else {
          window.localStorage.removeItem(REMEMBER_IDENTIFIER_KEY);
        }
      } catch {
        // ignore storage restrictions
      }

      if (res.role === 'admin') {
        setMemberToken(null);
        setAdminToken(res.token);
        onSuccess('admin');
      } else {
        setAdminToken(null);
        setMemberToken(res.token);
        onSuccess('member');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : authMode === 'create'
          ? 'Could not create ID'
          : 'Login failed'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalAuthLayout
      role="unified"
      authMode={authMode}
      onRegisterClick={() => {
        setError('');
        setNotice('');
        setIdentifier('');
        setPassword('');
        setAuthMode('create');
      }}
      onBackToLogin={() => {
        setError('');
        setNotice('');
        setIdentifier(savedIdentifier);
        setPassword('');
        setAuthMode('login');
      }}
      identifier={identifier}
      onIdentifierChange={setIdentifier}
      password={password}
      onPasswordChange={setPassword}
      rememberMe={rememberMe}
      onRememberMeChange={setRememberMe}
      error={error}
      notice={notice}
      loading={loading}
      onSubmit={handleSubmit}
      extraFields={authMode === 'create' ? (<div className="space-y-3 mb-4"><div><label className="block text-sm font-extrabold text-[#061E54] mb-1">আপনার নাম *</label><input value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="পুরো নাম লিখুন" className="w-full h-12 px-3 rounded-xl border border-slate-300 text-base font-semibold focus:border-[#0B3B8E] focus:outline-none" /></div><div><label className="block text-sm font-extrabold text-[#061E54] mb-1">মোবাইল নম্বর (Saudi/Bangladesh) — অথবা Gmail</label><input type="tel" value={regPhone} onChange={(e) => setRegPhone(e.target.value)} placeholder="+9665XXXXXXXX / 01XXXXXXXXX" className="w-full h-12 px-3 rounded-xl border border-slate-300 text-base font-semibold focus:border-[#0B3B8E] focus:outline-none" /></div><p className="text-xs font-bold text-slate-600">সহজ রেজিস্ট্রেশন: নাম, Saudi/Bangladesh মোবাইল অথবা Gmail ও পাসওয়ার্ড — ID সঙ্গে সঙ্গে খুলবে, Admin অনুমতি লাগবে না। পূর্ণ সদস্য ফরমের জন্য Admin অনুমোদন লাগবে।</p></div>) : undefined} identifierLabel={
        authMode === 'create'
          ? lang === 'bn'
            ? 'জিমেইল (Gmail) — অথবা মোবাইল'
            : 'Gmail — or mobile number'
          : lang === 'bn'
          ? 'মোবাইল নম্বর / জিমেইল / সদস্য আইডি'
          : t('identifierLabel')
      }
      identifierPlaceholder={
        authMode === 'create'
          ? 'yourname@gmail.com'
          : lang === 'bn'
          ? 'মোবাইল নম্বর লিখুন (অথবা জিমেইল)'
          : '01XXXXXXXXX / yourname@gmail.com / HNS-0001'
      }
      passwordMinLength={6}
    />
  );
}
