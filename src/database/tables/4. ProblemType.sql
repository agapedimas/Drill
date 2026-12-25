CREATE TABLE IF NOT EXISTS problem_type 
    (
        id INT 
            NOT NULL
            AUTO_INCREMENT,
        name VARCHAR(16) 
            CHARACTER SET ascii COLLATE ascii_bin 
            NOT NULL,

        PRIMARY KEY (id),
        UNIQUE KEY name (name)
    ) 
ENGINE=InnoDB DEFAULT CHARSET=ascii COLLATE=ascii_bin;

-- Add default Problem Types
INSERT IGNORE INTO Role (id, name) 
VALUES (1, 'final_exam'), (2, 'mid_exam'), (3, 'quiz');