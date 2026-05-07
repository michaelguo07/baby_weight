// CDC Recommended Vaccination Schedule for 0-24 months
// Source: CDC Immunization Schedule

const VACCINES = [
  {
    name: 'Hepatitis B (HepB)',
    doses: [
      { id: 'hepb_1', dose: '1st dose', ageLabel: 'Birth', ageMonths: 0 },
      { id: 'hepb_2', dose: '2nd dose', ageLabel: '1 month', ageMonths: 1 },
      { id: 'hepb_3', dose: '3rd dose', ageLabel: '6–18 months', ageMonths: 6 }
    ]
  },
  {
    name: 'Rotavirus (RV)',
    doses: [
      { id: 'rv_1', dose: '1st dose', ageLabel: '2 months', ageMonths: 2 },
      { id: 'rv_2', dose: '2nd dose', ageLabel: '4 months', ageMonths: 4 },
      { id: 'rv_3', dose: '3rd dose', ageLabel: '6 months', ageMonths: 6 }
    ]
  },
  {
    name: 'DTaP (Diphtheria, Tetanus, Pertussis)',
    doses: [
      { id: 'dtap_1', dose: '1st dose', ageLabel: '2 months', ageMonths: 2 },
      { id: 'dtap_2', dose: '2nd dose', ageLabel: '4 months', ageMonths: 4 },
      { id: 'dtap_3', dose: '3rd dose', ageLabel: '6 months', ageMonths: 6 },
      { id: 'dtap_4', dose: '4th dose', ageLabel: '15–18 months', ageMonths: 15 }
    ]
  },
  {
    name: 'Haemophilus influenzae type b (Hib)',
    doses: [
      { id: 'hib_1', dose: '1st dose', ageLabel: '2 months', ageMonths: 2 },
      { id: 'hib_2', dose: '2nd dose', ageLabel: '4 months', ageMonths: 4 },
      { id: 'hib_3', dose: '3rd dose', ageLabel: '6 months', ageMonths: 6 },
      { id: 'hib_4', dose: 'Booster', ageLabel: '12–15 months', ageMonths: 12 }
    ]
  },
  {
    name: 'Pneumococcal (PCV13)',
    doses: [
      { id: 'pcv_1', dose: '1st dose', ageLabel: '2 months', ageMonths: 2 },
      { id: 'pcv_2', dose: '2nd dose', ageLabel: '4 months', ageMonths: 4 },
      { id: 'pcv_3', dose: '3rd dose', ageLabel: '6 months', ageMonths: 6 },
      { id: 'pcv_4', dose: 'Booster', ageLabel: '12–15 months', ageMonths: 12 }
    ]
  },
  {
    name: 'Inactivated Poliovirus (IPV)',
    doses: [
      { id: 'ipv_1', dose: '1st dose', ageLabel: '2 months', ageMonths: 2 },
      { id: 'ipv_2', dose: '2nd dose', ageLabel: '4 months', ageMonths: 4 },
      { id: 'ipv_3', dose: '3rd dose', ageLabel: '6–18 months', ageMonths: 6 }
    ]
  },
  {
    name: 'Influenza (Flu)',
    doses: [
      { id: 'flu_1', dose: 'Annual dose', ageLabel: '6 months+, yearly', ageMonths: 6 }
    ]
  },
  {
    name: 'MMR (Measles, Mumps, Rubella)',
    doses: [
      { id: 'mmr_1', dose: '1st dose', ageLabel: '12–15 months', ageMonths: 12 }
    ]
  },
  {
    name: 'Varicella (Chickenpox)',
    doses: [
      { id: 'var_1', dose: '1st dose', ageLabel: '12–15 months', ageMonths: 12 }
    ]
  },
  {
    name: 'Hepatitis A (HepA)',
    doses: [
      { id: 'hepa_1', dose: '1st dose', ageLabel: '12–23 months', ageMonths: 12 },
      { id: 'hepa_2', dose: '2nd dose', ageLabel: '18–23 months', ageMonths: 18 }
    ]
  }
];
