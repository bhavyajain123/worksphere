import type { Response } from "express";
import type { Types } from "mongoose";
import User from "../models/User";
import Workspace from "../models/Workspace";
import type { AuthRequest } from "../middleware/auth";

// A new account belongs to no workspace, which leaves every page empty.
async function ensureWorkspace(userId: Types.ObjectId, name: string): Promise<void> {
  const hasOne = await Workspace.exists({
    $or: [{ owner: userId }, { members: userId }],
  });

  if (hasOne) return;

  // The upsert keeps two requests at the same time from making two.
  await Workspace.updateOne(
    { owner: userId },
    {
      $setOnInsert: {
        name: `${name}'s workspace`.slice(0, 120),
        description: "Personal workspace",
        members: [userId],
        plan: "free",
      },
    },
    { upsert: true }
  );
}

export async function session(req: AuthRequest, res: Response): Promise<void> {
  try {
    const user = await User.findById(req.user!.id);

    if (!user || !user.isActive) {
      res.status(404).json({ success: false, message: "User not found" });
      return;
    }

    // Admins already see every workspace.
    if (user.role !== "admin") {
      await ensureWorkspace(user._id, user.name).catch((error) =>
        console.error("Workspace setup failed:", error)
      );
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Session failed:", error);
    res.status(500).json({ success: false, message: "Unable to load session" });
  }
}