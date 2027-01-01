CREATE TABLE IF NOT EXISTS problem 
    (
        id INT UNSIGNED
            NOT NULL
            AUTO_INCREMENT,
        question MEDIUMTEXT 
            CHARACTER SET utf8mb4 COLLATE utf8mb4_bin 
            NOT NULL,
        year INT 
            NOT NULL,
        time_added BIGINT
            NOT NULL,
        last_edited BIGINT
            NULL,
        course_id VARCHAR(16)
            CHARACTER SET ascii COLLATE ascii_bin
            NOT NULL,
        topic_id INT UNSIGNED
            NOT NULL,
        problem_type_id INT
            NOT NULL,

        PRIMARY KEY (id, topic_id, course_id),

        CONSTRAINT fk_problem_topic
            FOREIGN KEY (topic_id, course_id)
            REFERENCES topic(id, course_id) 
            ON UPDATE CASCADE
            ON DELETE RESTRICT,

        CONSTRAINT fk_problem_type
            FOREIGN KEY (problem_type_id)
            REFERENCES problem_type(id) 
            ON UPDATE CASCADE
            ON DELETE RESTRICT
    ) 
ENGINE=InnoDB DEFAULT CHARSET=ascii COLLATE=ascii_bin;