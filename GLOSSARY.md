# Stitchmate

Stitchmate helps knitters keep track of the rows in their knitting projects.

## Language

**Project**:
Something a knitter is making or plans to make, owned by that knitter alone. It has one **Count** and, for now, exactly one **Subcounter**.

**Count**:
The row a knitter is on in a **Project**, from 1 to 99.
_Avoid_: Counter (the thing on screen that shows the count), row count

**Subcounter**:
A repeat within a **Project**, described by a start row and an interval, that can be on or off. Its number follows from the **Count**; it has no count of its own.
