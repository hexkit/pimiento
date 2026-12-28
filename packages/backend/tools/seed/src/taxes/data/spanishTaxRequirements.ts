import {
  type CreateTaxRequirement,
  TaxRequirementActor,
  TaxRequirementScope,
  type TaxRequirementStep,
} from '@pimiento/backend-tax-grpc';

export const CANARY_CAR_REQUIREMENT_NAME: string =
  'Reduced-mobility car recognised by the Canary tax agency';
export const CANARY_RETAILER_REQUIREMENT_NAME: string =
  'Buyer imports to resell as a Canary retailer';
export const CAR_REQUIREMENT_NAME: string =
  'Reduced-mobility car recognised by the Spanish tax agency';
export const EU_VAT_NUMBER_REQUIREMENT_NAME: string =
  'Buyer has a valid EU VAT number of another country';
export const SURCHARGE_REQUIREMENT_NAME: string =
  'Buyer is a retailer in the equivalence surcharge scheme';

const DISABILITY_CERTIFICATE_STEP: TaxRequirementStep = {
  actor: TaxRequirementActor.TAX_REQUIREMENT_ACTOR_BUYER,
  instructions:
    'IMSERSO or the autonomous community certifies a disability of at least 33% or the reduced mobility.',
  name: 'Get the disability certificate',
};

function buildCarRecognitionSteps(taxAgency: string): TaxRequirementStep[] {
  return [
    DISABILITY_CERTIFICATE_STEP,
    {
      actor: TaxRequirementActor.TAX_REQUIREMENT_ACTOR_BUYER,
      instructions: `Ask before the purchase, with the certificate and proof of what the car is for, to ${taxAgency}.`,
      name: 'Ask for the reduced rate',
    },
    {
      actor: TaxRequirementActor.TAX_REQUIREMENT_ACTOR_AUTHORITY,
      name: `Recognise the right, ${taxAgency}`,
    },
    {
      actor: TaxRequirementActor.TAX_REQUIREMENT_ACTOR_STORE,
      name: 'Keep a copy of the recognition with the invoice',
    },
  ];
}

export const SPANISH_TAX_REQUIREMENTS: readonly CreateTaxRequirement[] = [
  {
    name: CAR_REQUIREMENT_NAME,
    scope: TaxRequirementScope.TAX_REQUIREMENT_SCOPE_LINE,
    steps: buildCarRecognitionSteps('Agencia Tributaria'),
  },
  {
    name: CANARY_CAR_REQUIREMENT_NAME,
    scope: TaxRequirementScope.TAX_REQUIREMENT_SCOPE_LINE,
    steps: buildCarRecognitionSteps('Agencia Tributaria Canaria'),
  },
  {
    name: EU_VAT_NUMBER_REQUIREMENT_NAME,
    scope: TaxRequirementScope.TAX_REQUIREMENT_SCOPE_ORDER,
    steps: [
      {
        actor: TaxRequirementActor.TAX_REQUIREMENT_ACTOR_BUYER,
        name: 'Give the VAT number',
      },
      {
        actor: TaxRequirementActor.TAX_REQUIREMENT_ACTOR_STORE,
        name: 'Check the number in VIES and keep the answer',
      },
    ],
  },
  {
    name: SURCHARGE_REQUIREMENT_NAME,
    scope: TaxRequirementScope.TAX_REQUIREMENT_SCOPE_ORDER,
    steps: [
      {
        actor: TaxRequirementActor.TAX_REQUIREMENT_ACTOR_BUYER,
        name: 'Tell the store whether the scheme applies to the purchase',
      },
    ],
  },
  {
    name: CANARY_RETAILER_REQUIREMENT_NAME,
    scope: TaxRequirementScope.TAX_REQUIREMENT_SCOPE_ORDER,
    steps: [
      {
        actor: TaxRequirementActor.TAX_REQUIREMENT_ACTOR_BUYER,
        name: 'Tell the store that the goods are bought to resell',
      },
    ],
  },
];
