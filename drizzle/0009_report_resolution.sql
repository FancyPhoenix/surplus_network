ALTER TABLE reports
  ADD COLUMN resolved_at TIMESTAMPTZ,
  ADD COLUMN resolved_action VARCHAR(20);
