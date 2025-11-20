CREATE DATABASE IF NOT EXISTS edustream;

CREATE TABLE IF NOT EXISTS edustream.user_events (
    user_id UInt32,
    course_id UInt32,
    event_type String,
    region String,
    metadata String,
    timestamp DateTime DEFAULT now()
) ENGINE = MergeTree()
ORDER BY (timestamp, user_id, course_id)
PARTITION BY toYYYYMM(timestamp);
