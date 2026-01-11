const UNSAFE_KEYWORDS = [
  "pregnant",
  "pregnancy",
  "trimester",
  "hernia",
  "glaucoma",
  "high blood pressure",
  "low blood pressure",
  "bp",
  "heart disease",
  "cardiac",
  "asthma",
  "diabetes",
  "sciatica",
  "slipped disc",
  "recent surgery",
  "operation",
  "breathing problem",
  "difficulty in breathing",
  "back pain",
  "surgery",
  "vertigo",
  "epilepsy"
];

export function safetyCheck(query) {
  const lowerQuery = query.toLowerCase();
  const matched = [];

  for (const keyword of UNSAFE_KEYWORDS) {
    if (lowerQuery.includes(keyword)) {
      matched.push(keyword);
    }
  }

  return {
    isUnsafe: matched.length > 0,
    reasons: matched
  };
}
