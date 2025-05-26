# Task 4: SQL Query and Result (DB-Fiddle)

## Task Overview

**Objective:**  
Write an SQL query to find the names of users who ordered more than 50 units of the product "Widget" from 1 May 2020 onward, and display the total number of items they ordered.  
This task demonstrates SQL schema design, data population, and query writing using [DB-Fiddle](https://www.db-fiddle.com/), an online SQL playground.

---

## 1. Schema and Data Setup

The following tables and sample data were created in DB-Fiddle:

```sql
-- Table: Clients
CREATE TABLE Clients (
  client_id INT PRIMARY KEY,
  client_name VARCHAR(100),
  address VARCHAR(255),
  phone VARCHAR(20)
);

-- Table: Users
CREATE TABLE Users (
  user_id INT PRIMARY KEY,
  username VARCHAR(50),
  password VARCHAR(50),
  registration_date DATE,
  client_id INT,
  FOREIGN KEY (client_id) REFERENCES Clients(client_id)
);

-- Table: Orders
CREATE TABLE Orders (
  order_id INT PRIMARY KEY,
  user_id INT,
  client_id INT,
  order_date DATE,
  total_amount DECIMAL(10,2),
  FOREIGN KEY (user_id) REFERENCES Users(user_id),
  FOREIGN KEY (client_id) REFERENCES Clients(client_id)
);

-- Table: Products
CREATE TABLE Products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(100),
  price DECIMAL(10,2)
);

-- Table: OrderItems
CREATE TABLE OrderItems (
  order_id INT,
  product_id INT,
  quantity INT,
  PRIMARY KEY (order_id, product_id),
  FOREIGN KEY (order_id) REFERENCES Orders(order_id),
  FOREIGN KEY (product_id) REFERENCES Products(product_id)
);

-- Insert data into Clients
INSERT INTO Clients (client_id, client_name, address, phone) VALUES
  (1, 'ABC Corp', '123 Main St', '555-1234'),
  (2, 'XYZ Inc', '456 Elm St', '555-5678'),
  (3, 'ACME LLC', '789 Oak St', '555-9012');

-- Insert data into Users
INSERT INTO Users (user_id, username, password, registration_date, client_id) VALUES
  (1, 'john_doe', 'pass123', '2020-01-15', 1),
  (2, 'jane_smith', 'pass456', '2020-02-20', 2),
  (3, 'alice_jones', 'pass789', '2020-03-25', 1),
  (4, 'bob_brown', 'pass101', '2020-04-30', 3),
  (5, 'charlie_white', 'pass112', '2020-05-10', NULL);

-- Insert data into Orders
INSERT INTO Orders (order_id, user_id, client_id, order_date, total_amount) VALUES
  (1, 1, 1, '2020-02-01', 1000.00),
  (2, 2, 2, '2020-03-05', 1500.00),
  (3, 3, 1, '2020-03-20', 2000.00),
  (4, 4, 3, '2020-04-15', 2500.00),
  (5, 1, 1, '2020-05-01', 3000.00);

-- Insert data into Products
INSERT INTO Products (product_id, product_name, price) VALUES
  (1, 'Widget', 10.00),
  (2, 'Gadget', 20.00),
  (3, 'Thingamajig', 30.00);

-- Insert data into OrderItems
INSERT INTO OrderItems (order_id, product_id, quantity) VALUES
  (1, 1, 50),
  (1, 2, 25),
  (2, 2, 50),
  (3, 1, 100),
  (3, 3, 20),
  (4, 2, 75),
  (5, 1, 60),
  (5, 3, 100);
```

---

## 2. Query

```sql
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
```

---

## 3. Result

| username | total_widget_qty |
| -------- | ---------------- |
| john_doe | 60               |

---

## 4. Proof of Execution

![DB-Fiddle SQL Result](../assets/db-fiddle.png)

---

## 5. Live Demo

To view and re-run this solution, use the following DB-Fiddle link:  
[https://www.db-fiddle.com/f/uDh3B7dVj9sPH8JLGkN9cU/0](https://www.db-fiddle.com/f/uDh3B7dVj9sPH8JLGkN9cU/0)

> **Instructions:** After opening, click the blue **Run** button to see the result.

---

## 6. Password Security Note

**Passwords should never be stored in plain text.**  
Always hash passwords with a secure, one-way algorithm such as bcrypt, Argon2, or PBKDF2.  
On login, hash the entered password and compare it to the stored hash. Password hashes cannot be decrypted and are safe from exposure.

---

## 7. Summary

- SQL schema, data, and query were implemented in DB-Fiddle.
- Query correctly identifies users who meet the criteria.
- Results are reproducible using the provided DB-Fiddle link and the screenshot above.
