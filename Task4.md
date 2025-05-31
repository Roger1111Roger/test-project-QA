# SQL Query Example: Widget Orders Analysis

This SQL query demonstrates how to find users who ordered more than 50 Widgets before May 2020.

## Database Schema
The query uses the following tables:
- Clients
- Products
- OrderItems
- Users

## Query Description
The query joins multiple tables to find:
- Users who ordered more than 50 units of "Widget"
- Orders placed before May 1, 2020
- Total quantity ordered by each user

## Process
Sample data queries:
```sql
SELECT * FROM Clients;
SELECT * FROM Products;
SELECT * FROM OrderItems;
SELECT * FROM Users;
```
## Response
```sql
SELECT
    u.username,
    SUM(oi.quantity) AS total_widgets_ordered
FROM
    Users u
JOIN
    Orders o ON u.user_id = o.user_id
JOIN
    OrderItems oi ON o.order_id = oi.order_id
JOIN
    Products p ON oi.product_id = p.product_id
WHERE
    p.product_name = 'Widget'
    AND o.order_date <= '2020-05-01'
GROUP BY
    u.username
HAVING
    SUM(oi.quantity) > 50;
```
## Results
Output from query execution:

| username    | total_widgets_ordered |
|-------------|---------------------|
| alice_jones | 100                |

This shows:
- User "alice_jones" ordered 100 widgets
- Met criteria of >50 widgets ordered
- Orders were before May 2020

## Task 2
## Password Encryption Process

### Steps
1. **User Input**
    - User provides password during registration/login

2. **Password Hashing**
    - Password is processed using secure algorithms:
      - bcrypt
      - Argon2
    - Each password gets unique salt value

3. **Storage**
    - Only hashed version stored in database
    - Plain text passwords are never stored

4. **Authentication**
    - During login:
      - Input password is hashed with same method/salt
      - Hashed result compared with stored hash
      - Match confirms authenticity

### Security Note
This process ensures:
- One-way encryption
- Protection against rainbow table attacks
- Secure password verification
