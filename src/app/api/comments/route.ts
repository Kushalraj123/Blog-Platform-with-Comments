import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { content, postId } = await req.json();

    if (!content || !postId) {
      return NextResponse.json({ error: "Content and postId are required" }, { status: 400 });
    }

    const comment = await db.comment.create({
      data: {
        content,
        postId,
        authorId: session.user.id,
      },
      include: {
        author: { select: { name: true, email: true } }
      }
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error("Error creating comment:", error);
    return NextResponse.json({ error: "Failed to create comment" }, { status: 500 });
  }
}
