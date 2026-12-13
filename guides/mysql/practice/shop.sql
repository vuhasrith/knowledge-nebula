-- Practice tables for the MySQL study guide (neutral sample data).
-- Run in the mysql client:   SOURCE C:/path/to/knowledge-nebula/guides/mysql/practice/shop.sql
-- or paste it in. It creates a database called practice_shop and leaves it selected.
CREATE DATABASE IF NOT EXISTS practice_shop;
USE practice_shop;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS item;
DROP TABLE IF EXISTS customer;
DROP TABLE IF EXISTS person;

CREATE TABLE person(
  NAME VARCHAR(50) NOT NULL,
  MOBILE VARCHAR(10),
  CITY VARCHAR(30),
  TECHNOLOGY VARCHAR(20),
  SALARY DECIMAL(8,2)
);
INSERT INTO person VALUES
('amal','9000000001','Hyderabad','c',32000.00),
('bina','9000000002','vizag','python',35000.00),
('chen','8000000003','nizamabad','java',30000.00),
('dev','9000000004','Hyderabad','.NET',50000.00),
('esha','9000000005','nizamabad','python',32000.00),
('farid','8000000006','vizag','python',35000.00);

CREATE TABLE item(
  ID INT NOT NULL AUTO_INCREMENT,
  NAME VARCHAR(50) NOT NULL,
  PRICE DECIMAL(8,2) NOT NULL,
  PRIMARY KEY (ID)
);
CREATE TABLE customer(
  ID INT NOT NULL AUTO_INCREMENT,
  NAME VARCHAR(50),
  ADDRESS VARCHAR(250),
  PRIMARY KEY (ID)
);
CREATE TABLE orders(
  orderid INT NOT NULL AUTO_INCREMENT,
  customerid INT NOT NULL,
  itemid INT NOT NULL,
  PRIMARY KEY (orderid),
  FOREIGN KEY (customerid) REFERENCES customer (ID),
  FOREIGN KEY (itemid) REFERENCES item (ID)
);
INSERT INTO item(NAME, PRICE) VALUES ('phone',5000.00),('headset',2500.00),('keyboard',1200.00),('mouse',600.00),('laptop',150000.00);
INSERT INTO customer(NAME, ADDRESS) VALUES ('amal','Hyderabad'),('bina','vizag'),('chen','vijayawada'),('dev','Hyderabad');
INSERT INTO orders(customerid, itemid) VALUES (3,4),(3,2),(2,5),(4,1);

SELECT 'practice_shop is ready: try SELECT * FROM person;' AS done;
