CREATE TABLE IF NOT EXISTS course 
    (
        id VARCHAR(16) 
            CHARACTER SET ascii COLLATE ascii_bin 
            NOT NULL,
        name VARCHAR(128) 
            CHARACTER SET ascii COLLATE ascii_bin 
            NOT NULL,
        alias VARCHAR(16) 
            CHARACTER SET ascii COLLATE ascii_bin 
            NOT NULL,
        description VARCHAR(1000) 
            CHARACTER SET utf8mb4 COLLATE utf8mb4_bin 
            NOT NULL,
        semester INT
            NOT NULL,
        sks INT
            NOT NULL,
        banner_id INT UNSIGNED
            NOT NULL
            DEFAULT 1,

        PRIMARY KEY (id)
    ) 
ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;