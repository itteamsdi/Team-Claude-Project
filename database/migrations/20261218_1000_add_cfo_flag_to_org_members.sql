-- Who is the CFO, set by an admin in Manage Team.
-- The CFO approves expense claims from anyone with no line manager (for example the CEO),
-- before the finance team authorises payment as usual.
ALTER TABLE org_members
  ADD COLUMN IF NOT EXISTS is_cfo TINYINT(1) NOT NULL DEFAULT 0 AFTER is_ceo;
