CREATE TABLE IF NOT EXISTS reports (
  id text PRIMARY KEY, workloads jsonb NOT NULL, estimate jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS leads (
  id bigserial PRIMARY KEY, email text NOT NULL, company text, role text, spend_band text,
  report_id text NOT NULL REFERENCES reports(id), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS daily_llm_budget (
  day date PRIMARY KEY DEFAULT (now() AT TIME ZONE 'UTC')::date, spent_usd numeric NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS api_rate_limits (
  ip text NOT NULL, bucket text NOT NULL, hits integer NOT NULL, expires_at timestamptz NOT NULL,
  PRIMARY KEY(ip,bucket)
);
CREATE OR REPLACE FUNCTION reserve_llm_request(client_ip text, reservation numeric) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE current_spend numeric;
BEGIN
  INSERT INTO daily_llm_budget(day,spent_usd) VALUES ((now() AT TIME ZONE 'UTC')::date,0)
    ON CONFLICT(day) DO NOTHING;
  SELECT spent_usd INTO current_spend FROM daily_llm_budget WHERE day=(now() AT TIME ZONE 'UTC')::date FOR UPDATE;
  IF current_spend + reservation > 5 THEN RETURN false; END IF;
  UPDATE daily_llm_budget SET spent_usd=spent_usd+reservation WHERE day=(now() AT TIME ZONE 'UTC')::date;
  RETURN true;
END $$;
CREATE OR REPLACE FUNCTION consume_rate_limit(client_ip text, request_bucket text, maximum integer) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE count_now integer;
BEGIN
  DELETE FROM api_rate_limits WHERE expires_at < now();
  INSERT INTO api_rate_limits(ip,bucket,hits,expires_at) VALUES (client_ip,request_bucket,0,now()+interval '1 minute')
    ON CONFLICT(ip,bucket) DO NOTHING;
  SELECT hits INTO count_now FROM api_rate_limits WHERE ip=client_ip AND bucket=request_bucket FOR UPDATE;
  IF count_now >= maximum THEN RETURN false; END IF;
  UPDATE api_rate_limits SET hits=hits+1 WHERE ip=client_ip AND bucket=request_bucket;
  RETURN true;
END $$;
