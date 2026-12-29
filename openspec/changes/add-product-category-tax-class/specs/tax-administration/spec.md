# Spec Delta

## ADDED Requirements

### Requirement: Tax class of a category
The form of a product category SHALL offer every tax class of the store and the choice of none. The category list SHALL show the effective tax class of each category by name, and the category it is inherited from.

#### Scenario: Choose a tax class
- **WHEN** a manager saves the category Clothing with the tax class Clothing
- **THEN** the list shows the tax class Clothing on it
- **AND** shows it as inherited from Clothing on each subcategory that has none of its own

#### Scenario: Remove a tax class
- **WHEN** a manager saves a root category with no tax class
- **THEN** the list shows no tax class on it

#### Scenario: Store without tax classes
- **WHEN** a manager opens the form of a category in a store without tax classes
- **THEN** the form links to the page that creates them

#### Scenario: Tax class deleted while the form is open
- **WHEN** a manager saves a category with a tax class that someone else deleted
- **THEN** the form says that the tax class no longer exists and asks to choose another

#### Scenario: Deletion not applied yet
- **WHEN** a tax class was deleted and its categories still name it
- **THEN** the list shows no tax class on them, and no error

### Requirement: Tax class of a product
The page of a product SHALL show its effective tax class by name and the category it comes from, or that it has none.

#### Scenario: Inherited tax class
- **WHEN** a manager opens a product whose effective tax class is Notebooks
- **THEN** the page shows the tax class Notebooks and that it comes from Paper > Notebooks

#### Scenario: No tax class
- **WHEN** a manager opens a product without an effective tax class
- **THEN** the page says that the product has no tax class and gets the general tax rules

### Requirement: Warn before a deletion changes tax
The confirmation of a deletion SHALL say when it can change the tax class of products: for a tax class, that its categories lose it and inherit the one above them, if any, and for a category with an effective tax class, its own or inherited, that its products no longer get it through that category.

#### Scenario: Delete a tax class
- **WHEN** a manager starts to delete a tax class
- **THEN** the confirmation says that categories with it lose it and inherit the one above them, if any

#### Scenario: Delete a category with a tax class
- **WHEN** a manager starts to delete Jackets, which inherits the tax class of Clothing
- **THEN** the confirmation says that its products no longer get that tax class through Jackets

#### Scenario: Delete a category without a tax class
- **WHEN** a manager starts to delete a category without an effective tax class
- **THEN** the confirmation does not mention tax
