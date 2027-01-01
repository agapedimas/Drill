CREATE TABLE IF NOT EXISTS topic 
    (
        id INT UNSIGNED
            NOT NULL
            AUTO_INCREMENT,
        name VARCHAR(128) 
            CHARACTER SET ascii COLLATE ascii_bin 
            NOT NULL,
        problem_count INT
            NOT NULL
            DEFAULT 0,
        last_edited BIGINT
            NULL,
        course_id VARCHAR(16) 
            CHARACTER SET ascii COLLATE ascii_bin 
            NOT NULL,

        PRIMARY KEY (id, course_id),

        CONSTRAINT fk_topic_course 
            FOREIGN KEY (course_id) REFERENCES course(id) 
            ON UPDATE CASCADE
            ON DELETE RESTRICT
    ) 
ENGINE=InnoDB DEFAULT CHARSET=ascii COLLATE=ascii_bin;