# service-zone Specification

## Purpose

Records the places a fulfillment operation can serve, and lets callers create, delete, and find those service zones by identifier or by a location the zone covers.

## Requirements

### Requirement: Service zone result
The system SHALL return a service zone as its identifier and its name.

#### Scenario: Create or find returns the identifier and name
- **WHEN** a caller creates or finds a service zone named Iberia
- **THEN** the result for that zone contains its identifier and the name Iberia

### Requirement: Geo zone kinds
The system SHALL accept each geo zone as part of a service zone, and each geo zone SHALL be a country, a province, a city, or a zip. A country geo zone SHALL carry a country code. A province geo zone SHALL carry a country code and a province code. A city geo zone SHALL carry a country code, a province code, and a city. A zip geo zone SHALL carry a country code, a province code, a city, and a zip.

#### Scenario: Create the four geo zone kinds
- **WHEN** a caller creates a service zone with a country geo zone for ES, a province geo zone for ES and M, a city geo zone for ES, M, and Madrid, and a zip geo zone for ES, M, Madrid, and 28013
- **THEN** the system stores that service zone with those four geo zones

### Requirement: Create many service zones
The system SHALL store a batch of service zones as one change. Each service zone SHALL receive a new UUID version 4. After the batch is stored, the system SHALL return the stored identifier and name of each service zone in the batch.

#### Scenario: Create two service zones
- **WHEN** a caller creates a service zone named Iberia with geo zones and a service zone named Portugal with a country geo zone for PT
- **THEN** both service zones are stored with their geo zones
- **AND** the caller receives both identifiers and names
- **AND** each identifier is a new UUID version 4

#### Scenario: Storing the batch fails
- **WHEN** a caller creates a service zone with a geo zone and storing the service zones fails
- **THEN** the caller receives that failure
- **AND** the system stores no service zone from the batch
- **AND** the system stores no geo zone from the batch

#### Scenario: Reading the stored zones fails
- **WHEN** a caller creates a service zone and the batch is stored and the following read of those zones fails
- **THEN** the caller receives that read failure

### Requirement: Create a service zone with no geo zones
The system SHALL store a service zone that has a name and no geo zones, and SHALL return its identifier and name.

#### Scenario: Create Iberia with no geo zones
- **WHEN** a caller creates a service zone named Iberia with no geo zones
- **THEN** the system stores Iberia with no geo zones
- **AND** the caller receives Iberia's identifier and name

### Requirement: Create an empty batch
The system SHALL accept a create with no service zones, store nothing, and return an empty list.

#### Scenario: Create with an empty list
- **WHEN** a caller creates service zones with an empty list
- **THEN** the system stores nothing
- **AND** the caller receives an empty list

### Requirement: Service zone names
The system SHALL store the name the caller supplies, including an empty name. The system SHALL allow more than one service zone to use the same name.

#### Scenario: Empty name
- **WHEN** a caller creates a service zone with an empty name
- **THEN** the system stores that service zone
- **AND** a later find of its identifier returns the empty name

#### Scenario: Duplicate names
- **WHEN** a caller creates two service zones that are both named Iberia
- **THEN** the system stores both service zones
- **AND** both returned names are Iberia

### Requirement: Delete many service zones
The system SHALL remove each named service zone and the geo zones that belong to it as one change, and SHALL return an empty result.

#### Scenario: Delete two service zones
- **WHEN** a caller deletes two stored service zone identifiers
- **THEN** both service zones are gone
- **AND** their geo zones are gone
- **AND** the caller receives an empty result

#### Scenario: Removing the geo zones fails
- **WHEN** a caller deletes a stored service zone and removing its geo zones fails
- **THEN** the caller receives that failure
- **AND** the service zone remains
- **AND** its geo zones remain

#### Scenario: Unknown identifiers
- **WHEN** a caller deletes identifiers that match no service zone
- **THEN** the call succeeds
- **AND** service zones the caller did not name remain

### Requirement: Delete an empty list
The system SHALL accept a delete with no identifiers, remove nothing, and return an empty result.

#### Scenario: Delete with an empty list
- **WHEN** a caller deletes service zones with an empty identifier list
- **THEN** the system removes nothing
- **AND** the caller receives an empty result

### Requirement: Find without criteria
When a find supplies neither identifiers nor a location, the system SHALL return every service zone.

#### Scenario: Find all service zones
- **WHEN** a caller finds service zones without identifiers and without a location
- **THEN** the result contains every stored service zone

### Requirement: Find by identifier
When a find supplies one or more identifiers, the system SHALL return the service zones with those identifiers. An explicit empty identifier list SHALL match no service zone.

#### Scenario: Find one identifier
- **WHEN** a caller finds service zones with one stored identifier and no location
- **THEN** the result contains that service zone
- **AND** other service zones are absent

#### Scenario: Explicit empty identifier list
- **WHEN** a find is given an explicit empty identifier list and no location
- **THEN** the result contains no service zones

### Requirement: Fulfillment service empty identifier list
The fulfillment service SHALL treat an empty identifier list on a find as no identifier constraint.

#### Scenario: Service find with an empty identifier list
- **WHEN** a fulfillment service caller finds service zones with an empty identifier list and no location
- **THEN** the result contains every stored service zone

### Requirement: Find by covered location
When a find supplies a location, the system SHALL return the service zones that cover that location. When a find supplies both identifiers and a location, the system SHALL return a service zone only when its identifier is listed and it covers the location. The system SHALL return matching service zones with no defined order.

#### Scenario: City location
- **WHEN** a caller finds service zones for Madrid in province M of country ES
- **THEN** the result contains each service zone that covers that city

#### Scenario: Identifiers and a location together
- **WHEN** a caller finds service zones with one identifier and a location, and that service zone covers the location
- **THEN** the result contains that service zone
- **AND** a service zone that covers the location but has another identifier is absent
- **AND** the named service zone is absent when it does not cover the location

### Requirement: Coverage uses any geo zone
The system SHALL treat a service zone as covering a location when at least one of its geo zones covers that location. A service zone with no geo zones SHALL cover no location.

#### Scenario: One of two geo zones covers the location
- **WHEN** a service zone has a country geo zone for PT and a city geo zone for Madrid in province M of country ES
- **AND** a caller finds service zones for that Madrid city
- **THEN** the result contains that service zone

#### Scenario: Service zone with no geo zones
- **WHEN** a service zone has no geo zones
- **AND** a caller finds service zones for country ES
- **THEN** the result does not contain that service zone

### Requirement: Country geo zone coverage
A country geo zone SHALL cover every location with the same country code. It SHALL cover no location with a different country code.

#### Scenario: Country location in the same country
- **WHEN** a service zone has a country geo zone for ES
- **AND** a caller finds service zones for country ES
- **THEN** the result contains that service zone

#### Scenario: City in the same country
- **WHEN** a service zone has a country geo zone for ES
- **AND** a caller finds service zones for Madrid in province M of country ES
- **THEN** the result contains that service zone

#### Scenario: City in another country
- **WHEN** a service zone has a country geo zone for ES
- **AND** a caller finds service zones for Lisbon in province 11 of country PT
- **THEN** the result does not contain that service zone

### Requirement: Province geo zone coverage
A province geo zone SHALL cover a province, city, or zip location with the same country code and the same province code, or the code of a province inside its own by ISO 3166-2. It SHALL cover neither a country location nor a location in another province. For a zip location, the city and zip are irrelevant once the country code and province code match.

#### Scenario: Province location
- **WHEN** a service zone has a province geo zone for ES and M
- **AND** a caller finds service zones for province M of country ES
- **THEN** the result contains that service zone

#### Scenario: City in that province
- **WHEN** a service zone has a province geo zone for ES and M
- **AND** a caller finds service zones for Getafe in province M of country ES
- **THEN** the result contains that service zone

#### Scenario: Zip in that province
- **WHEN** a service zone has a province geo zone for ES and M
- **AND** a caller finds service zones for zip 28013 in Getafe, province M, country ES
- **THEN** the result contains that service zone

#### Scenario: Country location
- **WHEN** a service zone has a province geo zone for ES and M
- **AND** a caller finds service zones for country ES
- **THEN** the result does not contain that service zone

#### Scenario: Another province
- **WHEN** a service zone has a province geo zone for ES and M
- **AND** a caller finds service zones for province B of country ES
- **THEN** the result does not contain that service zone

#### Scenario: Province inside a region
- **WHEN** a service zone has a province geo zone for ES and MD, the region that contains the province M
- **AND** a caller finds service zones for province M of country ES
- **THEN** the result contains that service zone

#### Scenario: Council inside a nation
- **WHEN** a service zone has a province geo zone for GB and SCT, Scotland
- **AND** a caller finds service zones for province EDH, Edinburgh, of country GB
- **THEN** the result contains that service zone

#### Scenario: Region that contains the province
- **WHEN** a service zone has a province geo zone for ES and M
- **AND** a caller finds service zones for MD of country ES
- **THEN** the result does not contain that service zone

### Requirement: City geo zone coverage
A city geo zone SHALL cover that city and any zip in that city. A zip is in that city when the country code and the city match, and its province code is the same or inside the one of the geo zone by ISO 3166-2. It SHALL cover neither a country location, nor a province location, nor another city.

#### Scenario: Same city
- **WHEN** a service zone has a city geo zone for Madrid in province M of country ES
- **AND** a caller finds service zones for that city
- **THEN** the result contains that service zone

#### Scenario: Zip in that city
- **WHEN** a service zone has a city geo zone for Madrid in province M of country ES
- **AND** a caller finds service zones for zip 28013 in that city
- **THEN** the result contains that service zone

#### Scenario: Country location
- **WHEN** a service zone has a city geo zone for Madrid in province M of country ES
- **AND** a caller finds service zones for country ES
- **THEN** the result does not contain that service zone

#### Scenario: Province location
- **WHEN** a service zone has a city geo zone for Madrid in province M of country ES
- **AND** a caller finds service zones for province M of country ES
- **THEN** the result does not contain that service zone

#### Scenario: Another city in the same province
- **WHEN** a service zone has a city geo zone for Madrid in province M of country ES
- **AND** a caller finds service zones for Getafe in province M of country ES
- **THEN** the result does not contain that service zone

#### Scenario: Same city name in another province
- **WHEN** a service zone has a city geo zone for Madrid in province M of country ES
- **AND** a caller finds service zones for Madrid in province B of country ES
- **THEN** the result does not contain that service zone

#### Scenario: City of a region
- **WHEN** a service zone has a city geo zone for Madrid in the region MD of country ES
- **AND** a caller finds service zones for Madrid in province M of country ES
- **THEN** the result contains that service zone

### Requirement: Zip geo zone coverage
A zip geo zone SHALL cover a zip location only when the country code, city, and zip are the same, and its province code is the same or inside the one of the geo zone by ISO 3166-2. It SHALL cover neither a country location, nor a province location, nor a city location.

#### Scenario: Same zip
- **WHEN** a service zone has a zip geo zone for 28013 in Madrid, province M, country ES
- **AND** a caller finds service zones for that zip
- **THEN** the result contains that service zone

#### Scenario: Another zip in the same city
- **WHEN** a service zone has a zip geo zone for 28013 in Madrid, province M, country ES
- **AND** a caller finds service zones for zip 28001 in that city
- **THEN** the result does not contain that service zone

#### Scenario: Same zip in another city
- **WHEN** a service zone has a zip geo zone for 28013 in Madrid, province M, country ES
- **AND** a caller finds service zones for zip 28013 in Getafe, province M, country ES
- **THEN** the result does not contain that service zone

#### Scenario: City location
- **WHEN** a service zone has a zip geo zone for 28013 in Madrid, province M, country ES
- **AND** a caller finds service zones for Madrid in province M of country ES
- **THEN** the result does not contain that service zone

### Requirement: Location text
The system SHALL compare country codes and province codes as exact strings. It SHALL compare cities ignoring case and the spaces around them, and zips ignoring case, spaces, and hyphens. It SHALL store the city and the zip of a new geo zone without the spaces around them. A zip that was stored before MAY keep unusual ones, such as a no-break space, which change no comparison.

#### Scenario: Country code differs by case
- **WHEN** a service zone has a country geo zone for ES
- **AND** a caller finds service zones for country es
- **THEN** the result does not contain that service zone

#### Scenario: City differs by case and spaces
- **WHEN** a service zone has a city geo zone for Madrid in province M of country ES
- **AND** a caller finds service zones for `madrid ` in province M of country ES
- **THEN** the result contains that service zone

#### Scenario: Zip differs by case and inner spaces
- **WHEN** a service zone has a zip geo zone for `EH6 5DT` in Edinburgh, province EDH, country GB
- **AND** a caller finds service zones for zip `eh65dt` in Edinburgh, province EDH, country GB
- **THEN** the result contains that service zone

#### Scenario: Zip stored before with a no-break space
- **WHEN** a zip geo zone from before has a no-break space after its zip 28013
- **AND** a caller finds service zones for zip 28013 in the same city and province
- **THEN** the result contains that service zone

#### Scenario: City with a wildcard
- **WHEN** a service zone has a city geo zone for Madrid in province M of country ES
- **AND** a caller finds service zones for `Madr%` in province M of country ES
- **THEN** the result does not contain that service zone

### Requirement: Reject a geo zone with no kind
The fulfillment service SHALL reject a create when a geo zone does not name a country, province, city, or zip. The error SHALL be an invalid-argument error with the message "Geo zone is missing a zone." The service SHALL store nothing for that create.

#### Scenario: Geo zone without a kind
- **WHEN** a fulfillment service caller creates a service zone named Iberia whose geo zone names no kind
- **THEN** the caller receives an invalid-argument error with the message "Geo zone is missing a zone."
- **AND** the system stores no service zone

### Requirement: Reject a location filter with no kind
The fulfillment service SHALL reject a find when the location filter does not name a country, province, city, or zip. The error SHALL be an invalid-argument error with the message "Geo zone inclusion filter is missing a filter." The service SHALL NOT search for service zones.

#### Scenario: Location filter without a kind
- **WHEN** a fulfillment service caller finds service zones with a location filter that names no kind
- **THEN** the caller receives an invalid-argument error with the message "Geo zone inclusion filter is missing a filter."
- **AND** the system does not search for service zones
