"use client";

import { useEffect, useState, use } from "react";
import { formatDistanceToNow } from "date-fns";
import { User, MessageSquare, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function PostDetail({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  type PostData = {
    id: string;
    title: string;
    content: string;
    createdAt: string;
    author: { name: string | null; email: string };
    comments: { id: string; content: string; createdAt: string; author: { name: string | null; email: string } }[];
  };
  const [post, setPost] = useState<PostData | null>(null);
  const [loading, setLoading] = useState(true);
  const [commentContent, setCommentContent] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchPost() {
      try {
        const res = await fetch(`/api/posts/${resolvedParams.id}`);
        if (res.ok) {
          const data = await res.json();
          setPost(data);
        } else {
          setError("Post not found");
        }
      } catch (err) {
        setError("Error fetching post");
      } finally {
        setLoading(false);
      }
    }
    fetchPost();
  }, [resolvedParams.id]);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) return;

    setSubmittingComment(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentContent, postId: resolvedParams.id }),
      });

      if (res.ok) {
        const newComment = await res.json();
        setPost((prev) => prev ? ({
          ...prev,
          comments: [newComment, ...prev.comments],
        }) : prev);
        setCommentContent("");
      } else {
        const data = await res.json();
        alert(data.error || "Failed to add comment. Make sure you are logged in.");
      }
    } catch (err) {
      console.error(err);
      alert("An unexpected error occurred");
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return <div className="container" style={{ paddingTop: '120px', textAlign: 'center' }}>Loading post...</div>;
  }

  if (error || !post) {
    return (
      <div className="container" style={{ paddingTop: '120px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '16px' }}>{error || "Post not found"}</h1>
        <Link href="/" className="btn-primary" style={{ display: 'inline-flex' }}>Go Home</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '100px', paddingBottom: '60px' }}>
      <div className="bg-mesh"></div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ maxWidth: '800px', margin: '0 auto' }}
      >
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#94a3b8', marginBottom: '32px' }} className="hover:text-white">
          <ArrowLeft size={16} />
          Back to Feed
        </Link>
        
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '3rem', lineHeight: 1.2, marginBottom: '24px' }}>{post.title}</h1>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingBottom: '24px', borderBottom: '1px solid var(--glass-border)' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.2rem' }}>
              {post.author.name?.charAt(0) || post.author.email.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{post.author.name || "Anonymous"}</div>
              <div style={{ fontSize: '0.9rem', color: '#64748b' }}>
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              </div>
            </div>
          </div>
        </div>

        <div style={{ fontSize: '1.15rem', lineHeight: 1.8, color: '#e2e8f0', marginBottom: '60px', whiteSpace: 'pre-wrap' }}>
          {post.content}
        </div>

        <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '40px' }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MessageSquare size={20} />
            Comments ({post.comments.length})
          </h3>

          <form onSubmit={handleCommentSubmit} style={{ marginBottom: '40px' }}>
            <textarea
              value={commentContent}
              onChange={(e) => setCommentContent(e.target.value)}
              placeholder="Leave a comment..."
              className="glass"
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: '12px',
                color: 'white',
                minHeight: '100px',
                outline: 'none',
                marginBottom: '12px',
                border: '1px solid var(--glass-border)'
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" disabled={submittingComment || !commentContent.trim()} className="btn-primary" style={{ padding: '8px 24px', opacity: (submittingComment || !commentContent.trim()) ? 0.5 : 1 }}>
                {submittingComment ? "Posting..." : "Post Comment"}
              </button>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {post.comments.map((comment: PostData['comments'][0]) => (
              <motion.div 
                key={comment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card" 
                style={{ padding: '20px', borderRadius: '16px' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>
                    <User size={16} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{comment.author.name || "Anonymous"}</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                    </div>
                  </div>
                </div>
                <p style={{ color: '#cbd5e1', lineHeight: 1.6 }}>{comment.content}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
