'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "mx-aguinaldo-vac",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "MX",
    "jurisdiction": "MX",
    "taxYear": "2025-2026",
    "effectiveFrom": "2025-02-01",
    "effectiveTo": "2027-01-31",
    "reviewDue": "2027-01-15",
    "authority": "STPS (LFT Art. 76, 80, 87) · INEGI (UMA) · SAT (LISR Art. 93 XIV)",
    "officialUrl": "https://www.inegi.org.mx/temas/uma/",
    "checkedAt": "2026-12-31",
    "timeZone": "America/Mexico_City",
    "sources": [
      "Ley Federal del Trabajo Arts. 76, 78, 80, 87 — Aguinaldo (15d min), Vacaciones Dignas (12d+ Yr 1), Prima Vacacional (25% min) (https://www.gob.mx/profedet)",
      "INEGI Valor de la UMA 2026 eff. 2026-02-01 (MXN 117.31/day; 30 UMA = $3,519.30, 15 UMA = $1,759.65) and 2025 eff. 2025-02-01 (MXN 113.14/day; 30 UMA = $3,394.20, 15 UMA = $1,697.10) (https://www.inegi.org.mx/temas/uma/)",
      "LISR Art. 93 fracc. XIV (30 UMA aguinaldo exemption, 15 UMA prima vacacional exemption)"
    ],
    "exclusions": [
      "Local estimate only; excludes full monthly ISR bracket withholding and company-specific payroll deductions",
      "Vacation leave salary value is paid as regular payroll during leave; only Aguinaldo and Prima Vacacional are extra cash payouts"
    ],
    "assumptions": [
      "Monetary amounts are computed in integer centavos (1 MXN = 100 centavos) with HALF_UP rounding",
      "Monthly base salary converts to daily salary via the standard 30-day divisor"
    ]
  },
  "ruleSets": [
    {
      "id": "mx-uma-2025",
      "from": "2025-02-01",
      "toExclusive": "2026-02-01",
      "paramsRef": "mx2025"
    },
    {
      "id": "mx-uma-2026",
      "from": "2026-02-01",
      "toExclusive": "2027-02-01",
      "paramsRef": "mx2026"
    }
  ],
  "format": {
    "currency": "MXN",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "salaryBasis",
      "type": "enum",
      "options": [
        "monthly",
        "daily"
      ],
      "default": "monthly",
      "privacy": "public",
      "required": true
    },
    {
      "id": "salaryMxn",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "18000.00",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "yearsService",
      "type": "integer",
      "min": "0",
      "max": "50",
      "default": "3",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "aguinaldoDays",
      "type": "decimal",
      "scale": 1,
      "min": "10",
      "max": "3650",
      "default": "15",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "primaPct",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "2000",
      "default": "25",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "proportional",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "periodMode",
      "type": "enum",
      "options": [
        "dates",
        "days"
      ],
      "default": "dates",
      "privacy": "public",
      "required": true
    },
    {
      "id": "startDate",
      "type": "date",
      "default": "2026-01-01",
      "privacy": "private",
      "required": true
    },
    {
      "id": "endDate",
      "type": "date",
      "default": "2026-12-31",
      "privacy": "private",
      "required": true
    },
    {
      "id": "daysWorked",
      "type": "decimal",
      "scale": 1,
      "min": "10",
      "max": "3650",
      "default": "365",
      "emptyValue": "365",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    }
  ],
  "params": {
    "mx2025": {
      "umaYear": "2025",
      "umaDailyCentavos": "11314",
      "aguinaldoExemptCapCentavos": "339420",
      "primaExemptCapCentavos": "169710",
      "yearDays": "365",
      "yearDaysTenths": "3650",
      "vacBrackets": [
        {
          "min": "0",
          "max": "1",
          "days": "12"
        },
        {
          "min": "2",
          "max": "2",
          "days": "14"
        },
        {
          "min": "3",
          "max": "3",
          "days": "16"
        },
        {
          "min": "4",
          "max": "4",
          "days": "18"
        },
        {
          "min": "5",
          "max": "5",
          "days": "20"
        },
        {
          "min": "6",
          "max": "10",
          "days": "22"
        },
        {
          "min": "11",
          "max": "15",
          "days": "24"
        },
        {
          "min": "16",
          "max": "20",
          "days": "26"
        },
        {
          "min": "21",
          "max": "25",
          "days": "28"
        },
        {
          "min": "26",
          "max": "30",
          "days": "30"
        },
        {
          "min": "31",
          "max": "35",
          "days": "32"
        },
        {
          "min": "36",
          "max": "40",
          "days": "34"
        },
        {
          "min": "41",
          "max": "45",
          "days": "36"
        },
        {
          "min": "46",
          "max": "50",
          "days": "38"
        }
      ]
    },
    "mx2026": {
      "umaYear": "2026",
      "umaDailyCentavos": "11731",
      "aguinaldoExemptCapCentavos": "351930",
      "primaExemptCapCentavos": "175965",
      "yearDays": "365",
      "yearDaysTenths": "3650",
      "vacBrackets": [
        {
          "min": "0",
          "max": "1",
          "days": "12"
        },
        {
          "min": "2",
          "max": "2",
          "days": "14"
        },
        {
          "min": "3",
          "max": "3",
          "days": "16"
        },
        {
          "min": "4",
          "max": "4",
          "days": "18"
        },
        {
          "min": "5",
          "max": "5",
          "days": "20"
        },
        {
          "min": "6",
          "max": "10",
          "days": "22"
        },
        {
          "min": "11",
          "max": "15",
          "days": "24"
        },
        {
          "min": "16",
          "max": "20",
          "days": "26"
        },
        {
          "min": "21",
          "max": "25",
          "days": "28"
        },
        {
          "min": "26",
          "max": "30",
          "days": "30"
        },
        {
          "min": "31",
          "max": "35",
          "days": "32"
        },
        {
          "min": "36",
          "max": "40",
          "days": "34"
        },
        {
          "min": "41",
          "max": "45",
          "days": "36"
        },
        {
          "min": "46",
          "max": "50",
          "days": "38"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "umaYearOut",
      "op": "math.add",
      "args": [
        "$p.umaYear",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "umaDailyCentavos",
      "op": "math.add",
      "args": [
        "$p.umaDailyCentavos",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "daysInYear",
      "op": "math.add",
      "args": [
        "$p.yearDays",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isDaily",
      "op": "logic.eq",
      "args": [
        "$in.salaryBasis",
        {
          "literal": "daily"
        }
      ]
    },
    {
      "id": "dailyFromMonthly",
      "op": "math.divRound",
      "args": [
        "$in.salaryMxn",
        {
          "int": "30"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "dailyCentavos",
      "op": "logic.if",
      "args": [
        "$n.isDaily",
        "$in.salaryMxn",
        "$n.dailyFromMonthly"
      ]
    },
    {
      "id": "monthlyFromDaily",
      "op": "math.mul",
      "args": [
        "$in.salaryMxn",
        {
          "int": "30"
        }
      ]
    },
    {
      "id": "monthlyCentavos",
      "op": "logic.if",
      "args": [
        "$n.isDaily",
        "$n.monthlyFromDaily",
        "$in.salaryMxn"
      ]
    },
    {
      "id": "isDatesMode",
      "op": "logic.eq",
      "args": [
        "$in.periodMode",
        {
          "literal": "dates"
        }
      ]
    },
    {
      "id": "dateSpan",
      "op": "date.days",
      "args": [
        "$in.startDate",
        "$in.endDate"
      ],
      "includeStart": true,
      "includeEnd": true,
      "errorField": "endDate"
    },
    {
      "id": "dateSpanTenths",
      "op": "math.mul",
      "args": [
        "$n.dateSpan.activeDays",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "propActiveTenths",
      "op": "logic.if",
      "args": [
        "$n.isDatesMode",
        "$n.dateSpanTenths",
        "$in.daysWorked"
      ]
    },
    {
      "id": "daysWorkedTenths",
      "op": "logic.if",
      "args": [
        "$in.proportional",
        "$n.propActiveTenths",
        "$p.yearDaysTenths"
      ]
    },
    {
      "id": "daysWorkedWhole",
      "op": "math.divRound",
      "args": [
        "$n.daysWorkedTenths",
        {
          "int": "10"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "aguinaldoFullNum",
      "op": "math.mul",
      "args": [
        "$n.dailyCentavos",
        "$in.aguinaldoDays"
      ]
    },
    {
      "id": "aguinaldoFullCentavos",
      "op": "math.divRound",
      "args": [
        "$n.aguinaldoFullNum",
        {
          "int": "10"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "aguinaldoPropDen",
      "op": "math.mul",
      "args": [
        "$p.yearDays",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "aguinaldoPropCentavos",
      "op": "math.mulDivRound",
      "args": [
        "$n.aguinaldoFullNum",
        "$n.daysWorkedTenths",
        "$n.aguinaldoPropDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "aguinaldoGrossCentavos",
      "op": "logic.if",
      "args": [
        "$in.proportional",
        "$n.aguinaldoPropCentavos",
        "$n.aguinaldoFullCentavos"
      ]
    },
    {
      "id": "aguinaldoExemptCapCentavos",
      "op": "math.add",
      "args": [
        "$p.aguinaldoExemptCapCentavos",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "aguinaldoExemptCentavos",
      "op": "math.min",
      "args": [
        "$n.aguinaldoGrossCentavos",
        "$n.aguinaldoExemptCapCentavos"
      ]
    },
    {
      "id": "aguinaldoTaxableCentavos",
      "op": "math.sub",
      "args": [
        "$n.aguinaldoGrossCentavos",
        "$n.aguinaldoExemptCentavos"
      ]
    },
    {
      "id": "vacBracketDaysRaw",
      "op": "lookup.range",
      "args": [
        "$p.vacBrackets",
        "$in.yearsService"
      ],
      "field": "days"
    },
    {
      "id": "annualStatutoryDays",
      "op": "math.add",
      "args": [
        "$n.vacBracketDaysRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isFirstYearProp",
      "op": "logic.eq",
      "args": [
        "$in.yearsService",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "useVacProp",
      "op": "logic.or",
      "args": [
        "$in.proportional",
        "$n.isFirstYearProp"
      ]
    },
    {
      "id": "vacFullHundredths",
      "op": "math.mul",
      "args": [
        "$n.annualStatutoryDays",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "vacYearDenTenths",
      "op": "math.mul",
      "args": [
        "$p.yearDays",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "vacPropHundredths",
      "op": "math.mulDivRound",
      "args": [
        "$n.vacFullHundredths",
        "$n.daysWorkedTenths",
        "$n.vacYearDenTenths"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveVacDaysHundredths",
      "op": "logic.if",
      "args": [
        "$n.useVacProp",
        "$n.vacPropHundredths",
        "$n.vacFullHundredths"
      ]
    },
    {
      "id": "continuousMinDaysFloor",
      "op": "math.divRound",
      "args": [
        "$n.effectiveVacDaysHundredths",
        {
          "int": "100"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "continuousMinDays",
      "op": "math.min",
      "args": [
        "$n.continuousMinDaysFloor",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "vacPayFullCentavos",
      "op": "math.mul",
      "args": [
        "$n.dailyCentavos",
        "$n.annualStatutoryDays"
      ]
    },
    {
      "id": "vacPayPropCentavos",
      "op": "math.mulDivRound",
      "args": [
        "$n.vacPayFullCentavos",
        "$n.daysWorkedTenths",
        "$n.vacYearDenTenths"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "vacationPayCentavos",
      "op": "logic.if",
      "args": [
        "$n.useVacProp",
        "$n.vacPayPropCentavos",
        "$n.vacPayFullCentavos"
      ]
    },
    {
      "id": "primaGrossCentavos",
      "op": "math.mulDivRound",
      "args": [
        "$n.vacationPayCentavos",
        "$in.primaPct",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "primaExemptCapCentavos",
      "op": "math.add",
      "args": [
        "$p.primaExemptCapCentavos",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "primaExemptCentavos",
      "op": "math.min",
      "args": [
        "$n.primaGrossCentavos",
        "$n.primaExemptCapCentavos"
      ]
    },
    {
      "id": "primaTaxableCentavos",
      "op": "math.sub",
      "args": [
        "$n.primaGrossCentavos",
        "$n.primaExemptCentavos"
      ]
    },
    {
      "id": "extraGrossCentavos",
      "op": "math.add",
      "args": [
        "$n.aguinaldoGrossCentavos",
        "$n.primaGrossCentavos"
      ]
    },
    {
      "id": "extraExemptCentavos",
      "op": "math.add",
      "args": [
        "$n.aguinaldoExemptCentavos",
        "$n.primaExemptCentavos"
      ]
    },
    {
      "id": "extraTaxableCentavos",
      "op": "math.add",
      "args": [
        "$n.aguinaldoTaxableCentavos",
        "$n.primaTaxableCentavos"
      ]
    }
  ],
  "outputs": [
    {
      "id": "umaYear",
      "ref": "$n.umaYearOut",
      "type": "integer"
    },
    {
      "id": "umaDailyCentavos",
      "ref": "$n.umaDailyCentavos",
      "type": "money"
    },
    {
      "id": "dailyCentavos",
      "ref": "$n.dailyCentavos",
      "type": "money"
    },
    {
      "id": "monthlyCentavos",
      "ref": "$n.monthlyCentavos",
      "type": "money"
    },
    {
      "id": "daysInYear",
      "ref": "$n.daysInYear",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "daysWorkedTenths",
      "ref": "$n.daysWorkedTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "days"
    },
    {
      "id": "daysWorked",
      "ref": "$n.daysWorkedWhole",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "aguinaldoFullCentavos",
      "ref": "$n.aguinaldoFullCentavos",
      "type": "money"
    },
    {
      "id": "aguinaldoGrossCentavos",
      "ref": "$n.aguinaldoGrossCentavos",
      "type": "money"
    },
    {
      "id": "aguinaldoExemptCapCentavos",
      "ref": "$n.aguinaldoExemptCapCentavos",
      "type": "money"
    },
    {
      "id": "aguinaldoExemptCentavos",
      "ref": "$n.aguinaldoExemptCentavos",
      "type": "money"
    },
    {
      "id": "aguinaldoTaxableCentavos",
      "ref": "$n.aguinaldoTaxableCentavos",
      "type": "money"
    },
    {
      "id": "annualStatutoryDays",
      "ref": "$n.annualStatutoryDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "effectiveVacDaysHundredths",
      "ref": "$n.effectiveVacDaysHundredths",
      "type": "decimal",
      "scale": 2,
      "unit": "days"
    },
    {
      "id": "continuousMinDays",
      "ref": "$n.continuousMinDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "vacationPayCentavos",
      "ref": "$n.vacationPayCentavos",
      "type": "money"
    },
    {
      "id": "primaGrossCentavos",
      "ref": "$n.primaGrossCentavos",
      "type": "money"
    },
    {
      "id": "primaExemptCapCentavos",
      "ref": "$n.primaExemptCapCentavos",
      "type": "money"
    },
    {
      "id": "primaExemptCentavos",
      "ref": "$n.primaExemptCentavos",
      "type": "money"
    },
    {
      "id": "primaTaxableCentavos",
      "ref": "$n.primaTaxableCentavos",
      "type": "money"
    },
    {
      "id": "extraGrossCentavos",
      "ref": "$n.extraGrossCentavos",
      "type": "money"
    },
    {
      "id": "extraExemptCentavos",
      "ref": "$n.extraExemptCentavos",
      "type": "money"
    },
    {
      "id": "extraTaxableCentavos",
      "ref": "$n.extraTaxableCentavos",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "extraGrossCentavos",
          "aguinaldoGrossCentavos",
          "primaGrossCentavos",
          "extraTaxableCentavos"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "calc",
      "breakdown",
      "table"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "MX-LAW-CASE-1-AGUI-500-FULL-YEAR",
      "MX-LAW-CASE-2-AGUI-200-BELOW-EXEMPT",
      "MX-LAW-CASE-3-AGUI-500-HALF-YEAR-182P5",
      "MX-LAW-CASE-4-PRIMA-YR1-BELOW-EXEMPT",
      "MX-LAW-CASE-5-PRIMA-YR5-ABOVE-EXEMPT",
      "MX-2025-UMA-CAPS-CHECK",
      "MX-2026-DEFAULT-18K-3YR",
      "MX-PROP-DATE-SPAN-2026-H2",
      "MX-SENIORITY-BRACKET-JUMP-11YR",
      "MX-ZERO-SALARY-GUARD"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
