DROP TRIGGER IF EXISTS trg_problem_update;
CREATE TRIGGER trg_problem_update AFTER UPDATE ON problem FOR EACH ROW BEGIN
    IF OLD.topic_id != NEW.topic_id THEN
        -- Remove count on old topic
        UPDATE topic
        SET 
            problem_count = problem_count - 1,
            last_edited = (
                SELECT IFNULL(MAX(GREATEST(IFNULL(last_edited, 0), time_added)), 0)
                FROM problem
                WHERE topic = OLD.topic_id
            )
        WHERE id = OLD.topic_id\;

        -- Add count on new topic
        UPDATE topic
        SET 
            problem_count = problem_count + 1,
            last_edited = GREATEST(lastedited, IFNULL(NEW.last_edited, NEW.time_added))
        WHERE id = NEW.topic_id\;

    ELSE
        -- Only update last edited
        UPDATE topic
        SET 
            last_edited = (
                SELECT MAX(GREATEST(IFNULL(last_edited, 0), time_added))
                FROM problem
                WHERE topic_id = NEW.topic_id
            )
        WHERE id = NEW.topic_id\;
    END IF\;
END;