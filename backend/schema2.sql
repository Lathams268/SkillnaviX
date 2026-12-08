ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS otp_codes (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  attempts INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS domains (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS domain_id INT REFERENCES domains(id);

INSERT INTO domains (name, description) VALUES
  ('Python', 'Core Python, scripting and problem solving'),
  ('Java', 'Core Java, OOP and backend fundamentals'),
  ('AI/ML', 'Machine learning and AI foundations'),
  ('Full Stack', 'Frontend, backend and databases'),
  ('Cloud', 'Cloud computing and DevOps basics'),
  ('Cybersecurity', 'Security fundamentals and ethical hacking')
ON CONFLICT (name) DO NOTHING;
