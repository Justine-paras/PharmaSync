# database/schema.md

# Database Design

Database:
PostgreSQL

Principles:

* UUID primary keys
* created_at / updated_at everywhere
* soft delete where possible
* auditability

---

## users

id

email

full_name

role

created_at

updated_at

---

## suppliers

id

name

contact

email

lead_time_days

created_at

updated_at

---

## categories

id

name

created_at

---

## products

id

barcode

name

variant

category_id

supplier_id

unit_cost

selling_price

safety_stock

active

created_at

updated_at

Computed:

current_stock

inventory_value

---

## inventory_lots

id

product_id

lot_number

expiry_date

received_date

qty_received

qty_remaining

status

created_at

---

status:

ACTIVE

LOW

EXPIRING

EXPIRED

OUT

---

## stock_movements

id

product_id

lot_id

movement_type

qty

reference_type

reference_id

created_at

movement_type:

RECEIVE

SALE

RETURN

ADJUSTMENT

---

## sales_import

id

source_file

imported_at

status

rows_total

rows_success

rows_failed

---

## imported_sales_rows

id

import_id

inv

product

variant

selling_method

note

customer_name

price

cost

qty

total_product_price

total_product_cost

margin

datetime

status

---

## sales

id

transaction_number

sale_date

gross_sales

net_sales

profit

created_at

---

## sale_items

id

sale_id

product_id

lot_id

qty

price

cost

profit

created_at

---

## purchase_orders

id

supplier_id

status

created_at

status:

DRAFT

APPROVED

ORDERED

RECEIVED
