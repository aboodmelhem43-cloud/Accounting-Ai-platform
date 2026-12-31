import { cache } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";

// React.cache() deduplicates calls within a single render tree.
// Without this, every layout AND page calling getServerSession() triggers
// a fresh JWT callback (including the DB passwordChangedAt check with its
// 6-second timeout). Two calls × 6s = 12s, exceeding Vercel's 10-second
// function limit and silently killing the lambda → blank white page.
export const getSession = cache(() => getServerSession(authOptions));
