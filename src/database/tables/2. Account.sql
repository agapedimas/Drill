CREATE TABLE IF NOT EXISTS account 
    (
        id VARCHAR(128) 
            CHARACTER SET ascii COLLATE ascii_bin
            NOT NULL,
        google_id VARCHAR(255) 
            CHARACTER SET ascii COLLATE ascii_bin
            NOT NULL,
        email VARCHAR(128)
            CHARACTER SET ascii COLLATE ascii_bin 
            NOT NULL,
        name VARCHAR(255) 
            CHARACTER SET utf8mb4 COLLATE utf8mb4_bin
            NOT NULL,
        created_at BIGINT 
            NOT NULL, 
        role_id INT
            NOT NULL,
        picture_url VARCHAR(2048) 
            CHARACTER SET ascii COLLATE ascii_bin
            NULL,

        PRIMARY KEY (id),
        UNIQUE KEY email (email),
        UNIQUE KEY google_id (google_id),
            
        CONSTRAINT fk_role_account 
            FOREIGN KEY (role_id) REFERENCES role(id) 
            ON UPDATE CASCADE
            ON DELETE RESTRICT
    ) 
ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;