import { TaxConditionFixtures } from '../../../taxConditions/domain/fixtures/TaxConditionFixtures.js';
import { type TaxCondition } from '../../../taxConditions/domain/models/TaxCondition.js';
import { TaxPlace } from '../../../taxConditions/domain/models/TaxPlace.js';
import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { TaxEffect } from '../../../taxes/domain/models/TaxEffect.js';
import { type TaxRelation } from '../../../taxes/domain/models/TaxRelation.js';
import { TaxRelationKind } from '../../../taxes/domain/models/TaxRelationKind.js';
import { TaxRoundingLevel } from '../../../taxes/domain/models/TaxRoundingLevel.js';
import { TaxRoundingMode } from '../../../taxes/domain/models/TaxRoundingMode.js';
import { TaxScope } from '../../../taxes/domain/models/TaxScope.js';
import { type TaxRequirement } from '../../../taxRequirements/domain/models/TaxRequirement.js';
import { TaxRequirementScope } from '../../../taxRequirements/domain/models/TaxRequirementScope.js';
import { type TaxBracket } from '../../../taxRules/domain/models/TaxBracket.js';
import { TaxBracketMode } from '../../../taxRules/domain/models/TaxBracketMode.js';
import { TaxFormulaType } from '../../../taxRules/domain/models/TaxFormulaType.js';
import { type TaxPercentageFormula } from '../../../taxRules/domain/models/TaxPercentageFormula.js';
import { TaxRateType } from '../../../taxRules/domain/models/TaxRateType.js';
import { type TaxRule } from '../../../taxRules/domain/models/TaxRule.js';
import { type TaxRuleMatch } from '../../../taxRules/domain/models/TaxRuleMatch.js';
import { type TaxTreatment } from '../../../taxRules/domain/models/TaxTreatment.js';
import { TaxTreatmentType } from '../../../taxRules/domain/models/TaxTreatmentType.js';
import { UntaxedCategory } from '../../../taxRules/domain/models/UntaxedCategory.js';
import { type TaxSchedule } from '../../../taxSchedules/domain/models/TaxSchedule.js';
import { type TaxZone } from '../../../taxZones/domain/models/TaxZone.js';
import { type TaxZoneArea } from '../../../taxZones/domain/models/TaxZoneArea.js';
import { TaxZoneAreaEffect } from '../../../taxZones/domain/models/TaxZoneAreaEffect.js';
import { buildDecimal } from './buildDecimal.js';

const DATE_FIXTURE: Date = new Date('2026-12-26T00:00:00.000Z');
const STORE_ID_FIXTURE: string = 'store';

/** Records with readable identifiers, for calculations that store nothing. */
export class TaxScheduleFixtures {
  public static build(properties: Partial<TaxSchedule>): TaxSchedule {
    return {
      storeId: STORE_ID_FIXTURE,
      taxClassIds: [],
      taxes: [],
      taxRequirements: [],
      taxRules: [],
      taxZones: [],
      ...properties,
    };
  }

  /** A store with one tax zone, Spain, for its taxes. */
  public static buildForSpain(
    taxes: readonly Tax[],
    taxRules: readonly TaxRule[],
  ): TaxSchedule {
    return TaxScheduleFixtures.build({
      taxes,
      taxRules,
      taxZones: [
        TaxScheduleFixtures.buildTaxZone('zone', [
          TaxScheduleFixtures.buildArea('ES'),
        ]),
      ],
    });
  }

  public static buildArea(
    countryCode: string,
    properties: Partial<TaxZoneArea> = {},
  ): TaxZoneArea {
    return {
      city: null,
      countryCode,
      effect: TaxZoneAreaEffect.include,
      postalCode: null,
      provinceCode: null,
      ...properties,
    };
  }

  public static buildBrackets(
    mode: TaxBracketMode,
    currencyCode: string,
    brackets: readonly [string, string][],
  ): TaxTreatment {
    return TaxScheduleFixtures.buildPercentage('0', {
      rate: {
        brackets: brackets.map(
          ([from, rate]: [string, string]): TaxBracket => ({
            from: buildDecimal(from),
            rate: buildDecimal(rate),
          }),
        ),
        currencyCode,
        mode,
        type: TaxRateType.brackets,
      },
    });
  }

  public static buildPercentage(
    rate: string,
    properties: Partial<TaxPercentageFormula> = {},
  ): TaxTreatment {
    return {
      formula: {
        baseMultiplier: null,
        deductionAttributeKey: null,
        rate: { rate: buildDecimal(rate), type: TaxRateType.flat },
        rateIncludesItself: false,
        type: TaxFormulaType.percentage,
        ...properties,
      },
      type: TaxTreatmentType.taxed,
    };
  }

  public static buildRelation(
    kind: TaxRelationKind,
    relatedTaxId: string,
    conditions: readonly TaxCondition[] = [],
  ): TaxRelation {
    return { conditions, kind, relatedTaxId };
  }

  public static buildTax(id: string, properties: Partial<Tax> = {}): Tax {
    return {
      createdAt: DATE_FIXTURE,
      effect: TaxEffect.charge,
      id,
      isNeverIncluded: false,
      name: id,
      place: TaxPlace.destination,
      relations: [],
      rounding: { level: TaxRoundingLevel.line, mode: TaxRoundingMode.halfUp },
      scope: TaxScope.line,
      storeId: STORE_ID_FIXTURE,
      taxZoneId: 'zone',
      updatedAt: DATE_FIXTURE,
      ...properties,
    };
  }

  public static buildTaxRequirement(
    id: string,
    scope: TaxRequirementScope,
  ): TaxRequirement {
    return {
      createdAt: DATE_FIXTURE,
      id,
      name: id,
      scope,
      steps: [],
      storeId: STORE_ID_FIXTURE,
      updatedAt: DATE_FIXTURE,
    };
  }

  public static buildTaxRule(
    taxId: string,
    name: string,
    treatment: TaxTreatment,
    match: Partial<TaxRuleMatch> = {},
  ): TaxRule {
    return {
      createdAt: DATE_FIXTURE,
      id: `${taxId} ${name}`,
      match: {
        conditions: [],
        taxClassIds: [],
        taxRequirementIds: [],
        ...match,
      },
      name,
      rank: 10,
      storeId: STORE_ID_FIXTURE,
      taxId,
      treatment,
      updatedAt: DATE_FIXTURE,
      validity: { from: null, to: null },
    };
  }

  public static buildTaxZone(
    id: string,
    areas: readonly TaxZoneArea[],
  ): TaxZone {
    return {
      areas,
      createdAt: DATE_FIXTURE,
      id,
      name: id,
      storeId: STORE_ID_FIXTURE,
      updatedAt: DATE_FIXTURE,
    };
  }

  public static buildUntaxed(
    category: UntaxedCategory,
    reasonCode: string,
  ): TaxTreatment {
    return {
      category,
      reason: null,
      reasonCode,
      type: TaxTreatmentType.untaxed,
    };
  }

  /** The store of the example in the design, with a tax zone for France. */
  public static get withSpainAndFrance(): TaxSchedule {
    const excludedProvinces: string[] = ['CE', 'GC', 'ML', 'TF'];

    return TaxScheduleFixtures.build({
      taxClassIds: ['book', 'shipping', 'vehicle'],
      taxes: [
        TaxScheduleFixtures.buildTax('iva', { taxZoneId: 'spain' }),
        TaxScheduleFixtures.buildTax('igic', { taxZoneId: 'canary' }),
        TaxScheduleFixtures.buildTax('tva', { taxZoneId: 'france' }),
      ],
      taxRequirements: [
        TaxScheduleFixtures.buildTaxRequirement(
          'recognition',
          TaxRequirementScope.line,
        ),
        TaxScheduleFixtures.buildTaxRequirement(
          'vat number',
          TaxRequirementScope.order,
        ),
      ],
      taxRules: [
        TaxScheduleFixtures.buildTaxRule(
          'iva',
          'vehicles',
          TaxScheduleFixtures.buildPercentage('0.04'),
          { taxClassIds: ['vehicle'], taxRequirementIds: ['recognition'] },
        ),
        TaxScheduleFixtures.buildTaxRule(
          'iva',
          'books',
          TaxScheduleFixtures.buildPercentage('0.04'),
          { taxClassIds: ['book'] },
        ),
        TaxScheduleFixtures.buildTaxRule(
          'iva',
          'shipping',
          { type: TaxTreatmentType.followItems },
          { taxClassIds: ['shipping'] },
        ),
        TaxScheduleFixtures.buildTaxRule(
          'iva',
          'general',
          TaxScheduleFixtures.buildPercentage('0.21'),
        ),
        TaxScheduleFixtures.buildTaxRule(
          'igic',
          'general',
          TaxScheduleFixtures.buildPercentage('0.07'),
        ),
        TaxScheduleFixtures.buildTaxRule(
          'tva',
          'business',
          TaxScheduleFixtures.buildUntaxed(
            UntaxedCategory.intraCommunity,
            'VATEX-EU-IC',
          ),
          {
            conditions: [TaxConditionFixtures.withTypeBuyerKind],
            taxRequirementIds: ['vat number'],
          },
        ),
        TaxScheduleFixtures.buildTaxRule(
          'tva',
          'general',
          TaxScheduleFixtures.buildPercentage('0.20'),
        ),
      ],
      taxZones: [
        TaxScheduleFixtures.buildTaxZone('spain', [
          TaxScheduleFixtures.buildArea('ES'),
          ...excludedProvinces.map((provinceCode: string): TaxZoneArea =>
            TaxScheduleFixtures.buildArea('ES', {
              effect: TaxZoneAreaEffect.exclude,
              provinceCode,
            }),
          ),
        ]),
        TaxScheduleFixtures.buildTaxZone('canary', [
          TaxScheduleFixtures.buildArea('ES', { provinceCode: 'GC' }),
          TaxScheduleFixtures.buildArea('ES', { provinceCode: 'TF' }),
        ]),
        TaxScheduleFixtures.buildTaxZone('france', [
          TaxScheduleFixtures.buildArea('FR'),
        ]),
      ],
    });
  }

  /** An excise by litre, and a tax of 21% on the price and the excise. */
  public static get withSpirits(): TaxSchedule {
    return TaxScheduleFixtures.buildForSpain(
      [
        TaxScheduleFixtures.buildTax('iva', {
          relations: [
            TaxScheduleFixtures.buildRelation(
              TaxRelationKind.baseIncludes,
              'excise',
            ),
          ],
        }),
        TaxScheduleFixtures.buildTax('excise'),
      ],
      [
        TaxScheduleFixtures.buildTaxRule(
          'iva',
          'general',
          TaxScheduleFixtures.buildPercentage('0.21'),
        ),
        TaxScheduleFixtures.buildTaxRule(
          'excise',
          'spirits',
          {
            formula: {
              amount: buildDecimal('9.5896'),
              currencyCode: 'eur',
              type: TaxFormulaType.unit,
              unitsAttributeKey: 'litres',
            },
            type: TaxTreatmentType.taxed,
          },
          { taxClassIds: ['spirits'] },
        ),
      ],
    );
  }

  /** A state, a local and a single article tax on slices of the price. */
  public static get withTennessee(): TaxSchedule {
    return TaxScheduleFixtures.buildForSpain(
      ['state', 'local', 'single'].map((id: string): Tax =>
        TaxScheduleFixtures.buildTax(id),
      ),
      [
        TaxScheduleFixtures.buildTaxRule(
          'state',
          'general',
          TaxScheduleFixtures.buildPercentage('0.07'),
        ),
        TaxScheduleFixtures.buildTaxRule(
          'local',
          'first article',
          TaxScheduleFixtures.buildBrackets(TaxBracketMode.slice, 'usd', [
            ['0', '0.0225'],
            ['1600', '0'],
          ]),
        ),
        TaxScheduleFixtures.buildTaxRule(
          'single',
          'single article',
          TaxScheduleFixtures.buildBrackets(TaxBracketMode.slice, 'usd', [
            ['0', '0'],
            ['1600', '0.0275'],
            ['3200', '0'],
          ]),
        ),
      ],
    );
  }

  /** The tax of a second-hand item is charged on the margin of the store. */
  public static get withMargin(): TaxSchedule {
    return TaxScheduleFixtures.buildForSpain(
      [TaxScheduleFixtures.buildTax('iva')],
      [
        TaxScheduleFixtures.buildTaxRule(
          'iva',
          'margin',
          TaxScheduleFixtures.buildPercentage('0.21', {
            deductionAttributeKey: 'purchase_cost',
          }),
          { conditions: [TaxConditionFixtures.withTypeAttribute] },
        ),
        TaxScheduleFixtures.buildTaxRule(
          'iva',
          'general',
          TaxScheduleFixtures.buildPercentage('0.21'),
        ),
      ],
    );
  }
}
