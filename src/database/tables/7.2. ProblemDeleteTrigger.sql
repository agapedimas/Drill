DROP TRIGGER IF EXISTS trg_problem_delete;
CREATE TRIGGER trg_problem_delete AFTER DELETE ON problem FOR EACH ROW BEGIN
    UPDATE topic
    SET 
        problem_count = problem_count - 1,
        last_edited = (
            SELECT IFNULL(MAX(GREATEST(IFNULL(last_edited, 0), time_added)), 0)
            FROM problem
            WHERE topic = OLD.topic_id
        )
    WHERE id = OLD.topic_id\;
END;