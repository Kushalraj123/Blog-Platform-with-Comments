"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { User, LogOut, PenTool } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(null);

  useEffect(() => {
    // Check if session exists (simplified logic, in real app use an API endpoint to fetch session)
    const checkSession = async () => {
      try {
        const res = await fetch("/api/auth/session");
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Session check failed", error);
      }
    };
    
    // For this simplified demo, we'll just check if there's a cookie or just rely on simple state
    // Actually, let's just make an endpoint for session check or read it.
    checkSession();
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
  };

  return (
    <nav className="glass" style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 'var(--nav-height)', zIndex: 50 }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%' }}>
        <Link href="/" style={{ fontSize: '1.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }} className="text-gradient">
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
            N
          </div>
          Nebula
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          {user ? (
            <>
              <Link href="/create" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#cbd5e1' }} className="hover:text-white">
                <PenTool size={18} />
                Write
              </Link>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Link href="/profile">
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} className="hover:bg-white/20 transition-colors">
                    <User size={18} />
                  </div>
                </Link>
                <button onClick={handleLogout} style={{ background: 'transparent', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link href="/login" style={{ color: '#cbd5e1' }}>Log in</Link>
              <Link href="/register" className="btn-primary" style={{ padding: '8px 20px', borderRadius: '8px', fontSize: '0.9rem' }}>Sign up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
