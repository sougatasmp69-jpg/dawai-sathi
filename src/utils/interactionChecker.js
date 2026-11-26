import database from '../data/medicineDatabase.json';

/**
 * Checks if any two saved medicines have an interaction
 * Returns list of matching interaction warning objects
 */
export function checkMedicineInteractions(savedMedicines) {
  if (!savedMedicines || savedMedicines.length < 2) {
    return [];
  }

  const interactions = database.drug_interactions || [];
  const foundAlerts = [];

  // Normalize names/IDs in saved list
  const names = savedMedicines.map(m => (m.name || '').toLowerCase() + ' ' + (m.genericName || '').toLowerCase());

  for (const rule of interactions) {
    // Lookup full medicine records in db
    const med1Obj = database.medicines.find(m => m.id === rule.med1);
    const med2Obj = database.medicines.find(m => m.id === rule.med2);

    if (!med1Obj || !med2Obj) continue;

    const med1Keywords = [med1Obj.id, med1Obj.name.toLowerCase(), med1Obj.genericName.toLowerCase().split(' ')[0]];
    const med2Keywords = [med2Obj.id, med2Obj.name.toLowerCase(), med2Obj.genericName.toLowerCase().split(' ')[0]];

    const hasMed1 = names.some(n => med1Keywords.some(k => n.includes(k)));
    const hasMed2 = names.some(n => med2Keywords.some(k => n.includes(k)));

    if (hasMed1 && hasMed2) {
      foundAlerts.push({
        severity: rule.severity,
        warning_en: rule.warning_en,
        warning_hi: rule.warning_hi,
        med1Name: med1Obj.name,
        med2Name: med2Obj.name
      });
    }
  }

  return foundAlerts;
}
