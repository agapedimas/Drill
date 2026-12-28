DROP TRIGGER IF EXISTS trg_problem_insert;
CREATE TRIGGER trg_problem_insert AFTER INSERT ON problem FOR EACH ROW BEGIN
    UPDATE topic
    SET 
        problem_count = problem_count + 1,
        last_edited = GREATEST(last_edited, IFNULL(NEW.last_edited, NEW.time_added))
    WHERE id = NEW.topic_id\;
END;