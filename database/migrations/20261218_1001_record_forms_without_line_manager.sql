-- Self-certification, flexible working and DSE forms from someone with no line manager need no
-- approval: they are kept as a record (status 'recorded'). Forms of those types already waiting,
-- with nobody able to act on them, are marked 'recorded' too. Expense claims are not changed:
-- the CFO approves those.
UPDATE submissions s
  JOIN org_members o ON o.email = s.employee_email
   SET s.status = 'recorded', s.updated_at = CURRENT_TIMESTAMP(6)
 WHERE s.status = 'submitted'
   AND s.type IN ('self_cert', 'flex_work', 'dse')
   AND (o.manager_email IS NULL OR o.manager_email = '');
