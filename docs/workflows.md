# workflows.md

# Operational Workflows

## Receive Inventory

Supplier Delivery

↓

Open Receive Screen

↓

Select Supplier

↓

Add Products

↓

Assign Lot Number

↓

Enter Expiry

↓

Save

↓

Inventory Updated

---

## Daily Sales

Peddlr

↓

Export CSV

↓

Open Import Screen

↓

Upload File

↓

Validate

↓

Preview

↓

Confirm

↓

FIFO Deduction

↓

Inventory Updated

↓

Dashboard Refresh

---

## FIFO Logic

Product Sold

↓

Find Oldest Available Lot

↓

Deduct Quantity

↓

If Empty

↓

Move To Next Lot

↓

Record Movement

---

## Reorder Workflow

Dashboard Detects:

stock <= threshold

↓

Show Recommendation

↓

Review

↓

Create Purchase Order

---

## Expiry Workflow

Daily Scan

↓

Calculate Days To Expiry

↓

Assign Status

ACTIVE

WARNING

EXPIRING

EXPIRED

↓

Dashboard Alerts

---

## Reporting Workflow

Generate Metrics

↓

Aggregate Sales

↓

Aggregate Inventory

↓

Calculate Profit

↓

Export

---

## Error Recovery

Import Failure

↓

Show Errors

↓

Correct Data

↓

Retry

No inventory changes until successful import

---

## User Permissions

Owner

all actions

Staff

inventory
imports

Viewer

reports only
