-- 1. Ensure required roles exist
INSERT INTO roles (code, name, description)
VALUES
    ('USER', 'User', 'Restaurant staff account'),
    ('CUSTOMER', 'Customer', 'Restaurant customer account'),
    ('ADMIN', 'Admin', 'System administrator account')
    ON CONFLICT (code) DO NOTHING;


-- 2. Create staff account
-- Password: 123456
-- BCrypt cost factor: 12
INSERT INTO users (
    email,
    password_hash,
    full_name,
    status,
    kitchen_station,
    created_at,
    updated_at
)
VALUES (
           'staff@gmail.com',
           '$2y$12$QG5wobgjY8UVjZrK4cWxE.PrW64I3hRDJbg/yJhcNdMSCUnUlZN.G',
           'Restaurant Staff',
           'ACTIVE',
           NULL,
           NOW(),
           NOW()
       )
    ON CONFLICT (email) DO NOTHING;


-- 3. Create customer account
-- Password: 123456
INSERT INTO users (
    email,
    password_hash,
    full_name,
    status,
    kitchen_station,
    created_at,
    updated_at
)
VALUES (
           'cus1@gmail.com',
           '$2y$12$QG5wobgjY8UVjZrK4cWxE.PrW64I3hRDJbg/yJhcNdMSCUnUlZN.G',
           'Customer 1',
           'ACTIVE',
           NULL,
           NOW(),
           NOW()
       )
    ON CONFLICT (email) DO NOTHING;


-- 4. Assign USER role to staff@gmail.com
INSERT INTO user_roles (user_id, role_id, assigned_at)
SELECT u.id, r.id, NOW()
FROM users u
         CROSS JOIN roles r
WHERE u.email = 'staff@gmail.com'
  AND r.code = 'USER'
    ON CONFLICT (user_id, role_id) DO NOTHING;


-- 5. Assign CUSTOMER role to cus1@gmail.com
INSERT INTO user_roles (user_id, role_id, assigned_at)
SELECT u.id, r.id, NOW()
FROM users u
         CROSS JOIN roles r
WHERE u.email = 'cus1@gmail.com'
  AND r.code = 'CUSTOMER'
    ON CONFLICT (user_id, role_id) DO NOTHING;


INSERT INTO users (
    email,
    password_hash,
    full_name,
    status,
    kitchen_station,
    created_at,
    updated_at
)
VALUES (
           'admin1@gmail.com',
           '$2y$12$QG5wobgjY8UVjZrK4cWxE.PrW64I3hRDJbg/yJhcNdMSCUnUlZN.G',
           'Administrator 1',
           'ACTIVE',
           NULL,
           NOW(),
           NOW()
       )
    ON CONFLICT (email) DO NOTHING;

-- Assign all 3 roles to admin1@gmail.com
INSERT INTO user_roles (user_id, role_id, assigned_at)
SELECT u.id, r.id, NOW()
FROM users u
         CROSS JOIN roles r
WHERE u.email = 'admin1@gmail.com'
  AND r.code IN ('USER', 'CUSTOMER', 'ADMIN')
    ON CONFLICT (user_id, role_id) DO NOTHING;
