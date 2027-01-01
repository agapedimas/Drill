CREATE OR REPLACE VIEW view_course AS
SELECT
    course.*,
    NOT EXISTS (
        SELECT 1
        FROM topic
        WHERE topic.course_id = course.id
    ) AS is_deletable
FROM
    course
ORDER BY 
    semester, name ASC;