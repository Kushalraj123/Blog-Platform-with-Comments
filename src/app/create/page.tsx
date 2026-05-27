"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Send, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CreatePost() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });

      if (res.ok) {
        const data = await res.json();
        router.push(`/posts/${data.id}`);
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || "Failed to create post");
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '100px', paddingBottom: '60px' }}>
      <div className="bg-mesh"></div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ maxWidth: '800px', margin: '0 auto' }}
      >
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#94a3b8', marginBottom: '24px' }} className="hover:text-white">
          <ArrowLeft size={16} />
          Back to Feed
        </Link>
        
        <h1 style={{ fontSize: '2.5rem', marginBottom: '32px' }} className="text-gradient">Write a Story</h1>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '12px', borderRadius: '8px', marginBottom: '24px', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="glass"
              style={{ 
                width: '100%', 
                padding: '20px 24px', 
                borderRadius: '16px', 
                color: 'white', 
                outline: 'none',
                fontSize: '1.5rem',
                fontWeight: 600,
                border: '1px solid var(--glass-border)'
              }}
              placeholder="Title"
            />
          </div>
          <div>
            <textarea 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              className="glass"
              style={{ 
                width: '100%', 
                padding: '24px', 
                borderRadius: '16px', 
                color: '#f8fafc', 
                outline: 'none',
                fontSize: '1.1rem',
                minHeight: '400px',
                resize: 'vertical',
                lineHeight: '1.6',
                fontFamily: 'inherit',
                border: '1px solid var(--glass-border)'
              }}
              placeholder="Tell your story..."
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" disabled={loading} className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', opacity: loading ? 0.7 : 1 }}>
              {loading ? "Publishing..." : "Publish"}
              <Send size={16} />
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
