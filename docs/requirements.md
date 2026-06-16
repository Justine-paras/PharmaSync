# requirements.md

# Functional Requirements

## Authentication

Users can:

* Login
* Logout
* Reset password

Roles:

OWNER
STAFF
VIEWER

---

## Products

Create Product

Fields:

barcode
name
variant
category
supplier
unit_cost
selling_price
lead_time_days
safety_stock

Actions:

create
edit
archive
search

---

## Suppliers

Fields:

name
contact
email

Actions:

view
edit

---

## Inventory Lots

Inventory arrives in batches.

Fields:

product
lot_number
expiry_date
received_date
qty_received
qty_remaining

Rules:

multiple lots per product

expiry required

qty_remaining cannot go negative

---

## Receiving Inventory

Workflow:

select supplier

enter invoice

add products

generate lots

update stock

---

## Sales Import

Source:

Peddlr CSV

Columns:

INV
PRODUCT
VARIANT
SELLING METHOD
NOTE
CUSTOMER NAME
PRICE
COST
QTY
TOTAL PRODUCT PRICE
TOTAL PRODUCT COST
MARGIN
DATETIME

Requirements:

upload

preview

validate

import

error reporting

---

## FIFO Engine

Rules:

oldest lot deducted first

partial lot deduction allowed

multiple lots per sale allowed

prevent negative inventory

record lot usage

---

## Dashboard

Cards:

today revenue

today profit

inventory value

low stock

expiring soon

---

## Expiry

Views:

30 days

60 days

90 days

expired

---

## Purchasing

Low stock detection

Reorder recommendation

Purchase suggestions

---

## Reports

Daily sales

Inventory

Expiry

Profit

Export:

CSV

Excel

PDF

---

## Non Functional

Fast

Responsive

Backup enabled

Audit logs

Role security
