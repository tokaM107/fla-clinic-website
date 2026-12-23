-- Up Migration
CREATE TABLE user_credentials (
    user_id bigint PRIMARY KEY REFERENCES users ON DELETE CASCADE,
    login_id text NOT NULL,
    password_hash text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX user_credentials_login_id ON user_credentials(lower(login_id));

CREATE TABLE user_sessions (
    token_hash text PRIMARY KEY CHECK (length(token_hash) = 64),
    user_id bigint NOT NULL REFERENCES users ON DELETE CASCADE,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    revoked_at timestamptz
);
CREATE INDEX user_sessions_user_id ON user_sessions(user_id);

-- Down Migration
DROP TABLE user_sessions;
DROP TABLE user_credentials;
