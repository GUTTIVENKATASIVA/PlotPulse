DROP TABLE IF EXISTS plots;

CREATE TABLE plots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    number TEXT NOT NULL UNIQUE,
    size TEXT NOT NULL,
    status TEXT NOT NULL,
    price TEXT NOT NULL,
    description TEXT,
    hide_details INTEGER DEFAULT 0
);
