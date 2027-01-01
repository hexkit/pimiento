# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Exact location text`
- TO: `### Requirement: Location text`

## MODIFIED Requirements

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
The system SHALL compare country codes and province codes as exact strings. It SHALL compare cities ignoring case and the spaces around them, and zips ignoring case, spaces, and hyphens. It SHALL store the cities and zips of a geo zone without the spaces around them.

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

#### Scenario: City with a wildcard
- **WHEN** a service zone has a city geo zone for Madrid in province M of country ES
- **AND** a caller finds service zones for `Madr%` in province M of country ES
- **THEN** the result does not contain that service zone
