export function calculateLevel(totalExperience) {

  if (!totalExperience || totalExperience < 0) return 1;
  
  return Math.floor(Math.sqrt(totalExperience / 100)) + 1;

};