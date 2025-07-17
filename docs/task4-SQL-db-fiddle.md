Task 4: SQL Query and Result (DB-Fiddle)
🧾 Task Overview
Objective:
Write an SQL query to find the names of users who ordered more than 50 units of the product "Widget" from 1 May 2020 onward, and display the total number of items they ordered.
This task was executed using DB-Fiddle, an online SQL editor.

-- Table: Products
CREATE TABLE Products (
product_id INT PRIMARY KEY,
product_name VARCHAR(100),
price DECIMAL(10,2)
);

1. Schema and Data Summary
   The database consists of five interrelated tables:

Clients – Company details

Users – User credentials and client association

Orders – Orders placed by users

Products – Product catalog

OrderItems – Products in each order and their quantities

The data includes products like "Widget", "Gadget", and "Thingamajig", with orders ranging from early 2020.
The query selects users who ordered more than 50 units of "Widget" on or after May 1, 2020, and sums their quantities.

sql
Copy
Edit
SELECT
u.username,
SUM(oi.quantity) AS total_widget_qty
FROM
Users u
JOIN Orders o ON u.user_id = o.user_id
JOIN OrderItems oi ON o.order_id = oi.order_id
JOIN Products p ON oi.product_id = p.product_id
WHERE
p.product_name = 'Widget'
AND o.order_date >= '2020-05-01'
GROUP BY
u.username
HAVING
SUM(oi.quantity) > 50;

Explanation:
Although order_id = 5 occurs on May 1, 2020, and was placed by john_doe, it only includes "Thingamajig", not "Widget".
Hence, no user ordered more than 50 units of "Widget" from that date forward.

You can test the query using this DB-Fiddle link:
🔗 https://www.db-fiddle.com/f/uDh3B7dVj9sPH8JLGkN9cU/0

Instructions: Click the blue Run button to execute the query and verify the result.

🔐 6. Password Security Note
Passwords in the dataset are stored in plain text, which is insecure.

✔️ Best Practice:
Store only hashed passwords (e.g., using bcrypt, Argon2, or PBKDF2)

Never store or transmit plain-text passwords

At login, hash the user input and compare it with the stored hash

This approach ensures password safety even if the database is exposed.
