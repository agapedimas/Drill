CREATE OR REPLACE VIEW view_account AS
SELECT
    account.id,
    google_id, 
    email, 
    account.name AS name, 
    created_at, 
    role.name AS role,
    picture_url
FROM
    account
JOIN
    role ON role.id = account.role_id
ORDER BY
    account.name ASC;