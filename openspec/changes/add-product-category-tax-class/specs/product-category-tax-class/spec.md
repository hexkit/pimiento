# Spec Delta

## Purpose

Classifies a catalog for tax: a product category can name a tax class, the categories below it and the products in it inherit it, and every category and product has at most one effective tax class.

## ADDED Requirements

### Requirement: Set the tax class of a category
The system SHALL accept an optional tax class when a product category is created or updated. An update that does not mention the tax class SHALL leave it unchanged, and an update SHALL be able to clear it.

#### Scenario: Create with a tax class
- **WHEN** a caller creates the category Notebooks with the tax class Books of the same store
- **THEN** the stored category has the tax class Books

#### Scenario: Create without a tax class
- **WHEN** a caller creates a category and names no tax class
- **THEN** the stored category has no tax class of its own

#### Scenario: Replace the tax class
- **WHEN** a category has the tax class Books and a caller updates it with the tax class Notebooks
- **THEN** the category has the tax class Notebooks

#### Scenario: Clear the tax class
- **WHEN** a category has the tax class Books and a caller clears its tax class
- **THEN** the category has no tax class of its own

#### Scenario: Update something else
- **WHEN** a category has the tax class Books and a caller changes only its name
- **THEN** the category still has the tax class Books

### Requirement: The tax class belongs to the store
The system SHALL refuse a tax class that does not exist or that belongs to another store with a tax-class-not-found failure, and SHALL then change nothing.

#### Scenario: Tax class of another store
- **WHEN** a caller creates a category with a tax class of another store
- **THEN** the caller receives a tax-class-not-found failure
- **AND** no category is stored

#### Scenario: One unknown tax class among several categories
- **WHEN** a caller creates two categories in one call and one names an unknown tax class
- **THEN** the caller receives a tax-class-not-found failure
- **AND** neither category is stored

#### Scenario: Malformed identifier
- **WHEN** a caller updates a category with a tax class identifier that is not a UUID
- **THEN** the caller receives a tax-class-not-found failure

### Requirement: Tax service outage
When the tax service cannot be reached or does not answer in 5 seconds, a write that names a tax class SHALL fail with a tax-class-directory-unavailable failure and change nothing. A write that names no tax class or clears it, and every read, SHALL work without the tax service.

#### Scenario: Naming a tax class while tax is down
- **WHEN** the tax service is down and a caller updates a category with a tax class
- **THEN** the caller receives a tax-class-directory-unavailable failure
- **AND** the category does not change

#### Scenario: Clearing a tax class while tax is down
- **WHEN** the tax service is down and a caller clears the tax class of a category
- **THEN** the category has no tax class of its own

### Requirement: Effective tax class of a category
The system SHALL answer, with every product category, its own tax class and its effective tax class. The effective tax class SHALL be its own, or else the one of its nearest ancestor that has its own, or else none, and SHALL name the category it is set on.

#### Scenario: Inherited from the parent
- **WHEN** Clothing has the tax class Clothing and its child Jackets has none
- **THEN** Jackets has no tax class of its own and the effective tax class Clothing
- **AND** the effective tax class names the category Clothing

#### Scenario: Inherited from a distant ancestor
- **WHEN** Paper has the tax class Books, its child Stationery has none, and Notebooks under Stationery has none
- **THEN** the effective tax class of Notebooks is Books

#### Scenario: Own tax class wins
- **WHEN** Paper has the tax class Books and its child Notebooks has the tax class Notebooks
- **THEN** the effective tax class of Notebooks is Notebooks

#### Scenario: None in the tree
- **WHEN** neither a category nor any of its ancestors has a tax class
- **THEN** the category has no effective tax class

#### Scenario: Move to another parent
- **WHEN** Jackets has no tax class of its own and moves from Clothing, with the tax class Clothing, to Gear, with the tax class Bags
- **THEN** the effective tax class of Jackets is Bags

### Requirement: Effective tax class of a product
The system SHALL answer, with every product, at most one effective tax class. Among the categories of the product and all their ancestors, the tax class set on the deepest category SHALL win. Between categories of the same depth, the one with the lowest rank SHALL win, then the first by name, then the first by identifier. Inactive and internal categories SHALL count. The effective tax class SHALL name the category it is set on.

#### Scenario: Product in one category
- **WHEN** a product is only in Jackets, whose effective tax class is Clothing
- **THEN** the effective tax class of the product is Clothing
- **AND** it names the category Clothing, not Jackets

#### Scenario: The most specific category wins
- **WHEN** a product is in the root category Gifts, with the tax class Bags, and in Notebooks under Paper, with the tax class Notebooks
- **THEN** the effective tax class of the product is Notebooks

#### Scenario: Depth is where the tax class is set
- **WHEN** a product is in Boxes, two levels under the root category Gifts that has the tax class Bags, and in Notebooks under Paper, with the tax class Notebooks, and Boxes and the category between have none
- **THEN** the effective tax class of the product is Notebooks

#### Scenario: Same depth
- **WHEN** a product is in the root categories Gifts, with rank 1 and the tax class Bags, and Paper, with rank 0 and the tax class Books
- **THEN** the effective tax class of the product is Books

#### Scenario: A category without a tax class does not count
- **WHEN** a product is in Lighting, which has no effective tax class, and in Paper, with the tax class Books
- **THEN** the effective tax class of the product is Books

#### Scenario: No tax class
- **WHEN** a product has no categories, or none of them has an effective tax class
- **THEN** the product has no effective tax class

### Requirement: Deleted tax class
Once product applies the deletion of a tax class, the system SHALL NOT answer it as the own or effective tax class of any category or product. Effective tax classes SHALL follow from the tax classes that remain.

#### Scenario: Fall back to an ancestor
- **WHEN** Paper has the tax class Books, its child Notebooks has the tax class Notebooks, and the tax class Notebooks is deleted
- **THEN** the category Notebooks has no tax class of its own and the effective tax class Books
- **AND** a product that is only in Notebooks has the effective tax class Books

### Requirement: Deleted category
When a category is deleted, its products SHALL get their effective tax class from their remaining categories, whether the tax class was set on the deleted category or inherited through it.

#### Scenario: Product in another category
- **WHEN** a product is in Notebooks, with the tax class Notebooks, and in Gifts, with the tax class Bags, and Notebooks is deleted
- **THEN** the effective tax class of the product is Bags

#### Scenario: Inherited through the deleted category
- **WHEN** Clothing has a tax class, its child Jackets has none, a product is only in Jackets, and Jackets is deleted
- **THEN** the product has no effective tax class

### Requirement: Write the tax class of a category over HTTP
`POST` and `PATCH` of a product category SHALL accept `taxClassId`. A `PATCH` with `null` SHALL clear it, and one without it SHALL leave it unchanged. No other operation SHALL set a tax class.

#### Scenario: A manager sets a tax class
- **WHEN** a manager of the store sends `PATCH` for a category with the `taxClassId` of a tax class of the store
- **THEN** the response status is 200
- **AND** `taxClassId` is that identifier, and `effectiveTaxClass` holds it with the identifier of the category

#### Scenario: A manager clears a tax class
- **WHEN** a manager of the store sends `PATCH` for a root category with `{"taxClassId":null}`
- **THEN** the response status is 200
- **AND** `taxClassId` and `effectiveTaxClass` are `null`

#### Scenario: A product cannot set it
- **WHEN** a manager sends `PATCH` for a product with `effectiveTaxClass`
- **THEN** the response status is 400 with the code `invalid-request`

### Requirement: Read tax classes over HTTP
Every category answer SHALL hold `taxClassId` and `effectiveTaxClass`, and every product answer `effectiveTaxClass`, each `null` when there is none. An `effectiveTaxClass` SHALL hold exactly `productCategoryId` and `taxClassId`.

#### Scenario: Read an inherited tax class
- **WHEN** Clothing has a tax class, its child Jackets has none, and a manager lists the category Jackets
- **THEN** its `taxClassId` is `null`
- **AND** its `effectiveTaxClass` holds the identifier of Clothing and its tax class

### Requirement: Tax class failures of a category over HTTP
A tax-class-not-found failure of a category write SHALL be 404 with the code `tax-class-not-found`, and an unavailable tax service 503 with the code `service-unavailable`.

#### Scenario: Tax class of another store
- **WHEN** a manager sends `POST` for a category with a tax class of another store
- **THEN** the response status is 404 with the code `tax-class-not-found`

#### Scenario: Tax service down
- **WHEN** the tax service cannot be reached and a manager sends `PATCH` for a category with a `taxClassId`
- **THEN** the response status is 503 with the code `service-unavailable`
