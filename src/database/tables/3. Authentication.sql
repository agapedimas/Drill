CREATE TABLE IF NOT EXISTS authentication 
    (
        id INT 
            NOT NULL 
            AUTO_INCREMENT, 
        account_id VARCHAR(128) 
            CHARACTER SET ascii COLLATE ascii_bin 
            NOT NULL, 
        ip_address VARCHAR(45)
            CHARACTER SET ascii COLLATE ascii_bin 
            NOT NULL,
        time BIGINT 
            NOT NULL,

        PRIMARY KEY (id, account_id),
        UNIQUE KEY (account_id),

        CONSTRAINT fk_authentication_account 
            FOREIGN KEY (account_id) REFERENCES account(id) 
            ON UPDATE CASCADE
            ON DELETE CASCADE
    ) 
ENGINE=InnoDB DEFAULT CHARSET=ascii COLLATE=ascii_bin;