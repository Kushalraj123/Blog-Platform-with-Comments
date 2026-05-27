import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { MessageSquare, Heart, PenTool, Calendar, Mail, User as UserIcon } from "lucide-react";

export default async function ProfilePage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      posts: {
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { comments: true } }
        }
      },
      _count: {
        select: { comments: true, posts: true }
      }
    }
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="container" style={{ paddingTop: '100px', paddingBottom: '60px' }}>
      <div className="bg-mesh"></div>
      
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '32px' }} className="text-gradient">Account Details</h1>

        <div className="glass-card" style={{ padding: '32px', marginBottom: '40px', display: 'flex', alignItems: 'flex-start', gap: '24px', flexWrap: 'wrap' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '2rem' }}>
            {user.name?.charAt(0) || user.email.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: '250px' }}>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>{user.name || "Anonymous User"}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', color: '#cbd5e1' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={16} />
                <span>{user.email}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={16} />
                <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '20px', background: 'rgba(0,0,0,0.2)', padding: '16px 24px', borderRadius: '16px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>{user._count.posts}</div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Posts</div>
            </div>
            <div style={{ width: '1px', background: 'var(--glass-border)' }}></div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--secondary)' }}>{user._count.comments}</div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Comments</div>
            </div>
          </div>
        </div>

        <h3 style={{ fontSize: '1.5rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <PenTool size={20} />
          Your Posts
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {user.posts.length === 0 ? (
            <div className="glass" style={{ padding: '32px', textAlign: 'center', borderRadius: '16px', color: '#94a3b8' }}>
              You haven't written any posts yet. <Link href="/create" style={{ color: 'var(--primary)' }}>Start writing now.</Link>
            </div>
          ) : (
            user.posts.map((post) => (
              <Link href={`/posts/${post.id}`} key={post.id}>
                <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h4 style={{ fontSize: '1.25rem', fontWeight: 600 }}>{post.title}</h4>
                    <span style={{ fontSize: '0.8rem', color: '#64748b', whiteSpace: 'nowrap' }}>
                      {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p style={{ color: '#94a3b8', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {post.content}
                  </p>
                  <div style={{ display: 'flex', gap: '16px', color: '#64748b', fontSize: '0.9rem', marginTop: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MessageSquare size={16} />
                      <span>{post._count.comments} Comments</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
