CREATE OR REPLACE VIEW AccountView AS
SELECT
    Account.id, 
    email, 
    fullname, 
    created, 
    Role.name AS role, 
    pictureId
FROM
    Account
JOIN
    Role ON Role.id = Account.roleId;