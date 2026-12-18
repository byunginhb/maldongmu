-- sqlite3 -readonly -header -column apps/server/data/maldongmu.db < scripts/chat-retention.sql
-- Weekly cohorts by first user message, KST. Exclude the current (partial) day.
-- Look through all prior messages so a returning user isn't counted as new.
WITH sends AS (
  SELECT c.user_id AS uid, m.created_at AS ts,
         date(m.created_at, '+9 hours') AS day,
         lag(m.created_at) OVER (PARTITION BY c.user_id ORDER BY m.created_at, m.rowid) AS prev
  FROM messages m JOIN conversations c ON c.id = m.conversation_id
  WHERE m.role = 'user' AND m.created_at < datetime('now', '+9 hours', 'start of day', '-9 hours')
), visits AS (
  SELECT *, min(day) OVER (PARTITION BY uid) AS first_day,
         max(CASE WHEN ts >= datetime(prev, '+30 minutes') THEN 1 ELSE 0 END)
             OVER (PARTITION BY uid ORDER BY ts) AS after_break
  FROM sends
), per_user AS (
  SELECT uid, first_day, date(first_day, '-6 days', 'weekday 1') AS week_of,
         sum(after_break = 0) AS turns,
         strftime('%s', max(CASE WHEN after_break = 0 THEN ts END)) - strftime('%s', min(ts)) AS span,
         max(day = date(first_day, '+1 day')) AS d1,
         max(day = date(first_day, '+7 days')) AS d7
  FROM visits WHERE first_day >= date('now', '+9 hours', '-55 days', 'weekday 1')
  GROUP BY uid, first_day
)
SELECT week_of, count(*) AS chatters, sum(turns >= 2) AS sent_2, sum(turns >= 5) AS sent_5,
       round(avg(span), 1) AS avg_send_span_sec,
       sum(d1) AS d1_returned, sum(first_day < date('now', '+9 hours', '-1 day')) AS d1_eligible,
       sum(d7) AS d7_returned, sum(first_day < date('now', '+9 hours', '-7 days')) AS d7_eligible
FROM per_user GROUP BY week_of ORDER BY week_of DESC;

-- Distinct users per action, last 14 complete days. No raw conversation or user identifiers in the result.
SELECT name,
       CASE WHEN name IN ('question_sent','home_question_open') THEN json_extract(props, '$.source')
            WHEN name = 'new_year_card_guide' THEN json_extract(props, '$.source')
            WHEN name = 'home_new_year_open' OR name GLOB 'new_year_*' THEN json_extract(props, '$.reader') END AS source,
       count(DISTINCT user_id) AS users, count(*) AS actions
FROM events WHERE name IN ('chat_active_60','chat_active_180','home_resume','home_question_open','question_sent','year_end_continue','home_new_year_open','new_year_reading','new_year_followup','new_year_continue',
  'new_year_card_guide','new_year_card_open','new_year_card_share','new_year_card_save','new_year_card_copy','new_year_card_view','new_year_card_start')
  AND created_at >= datetime('now', '+9 hours', 'start of day', '-14 days', '-9 hours')
  AND created_at < datetime('now', '+9 hours', 'start of day', '-9 hours')
GROUP BY name, source ORDER BY name, source;
