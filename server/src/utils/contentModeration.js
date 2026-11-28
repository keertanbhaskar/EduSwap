/**
 * Content Moderation Utility
 * Detects abusive words, inappropriate content, and protects user privacy
 */

// Comprehensive list of abusive/inappropriate words
const ABUSIVE_WORDS = [
  // Common abusive words (add more as needed)
  "fuck", "shit", "bitch", "ass", "damn", "crap", "bastard", "whore",
  "slut", "dick", "cock", "pussy", "cunt", "motherfucker", "asshole",
  "bloody", "nigger", "faggot", "retard", "idiot", "stupid", "dumb",
  "hate", "kill", "die", "suicide", "rape", "sex", "porn", "nude",
  
  // Variations and censored versions
  "f**k", "sh*t", "b*tch", "a**", "d*mn", "f*ck", "sh!t", "b!tch",
  "fck", "fuk", "sht", "btch", "azz", "asz",
  
  // Harassment words
  "harass", "bully", "threaten", "attack", "abuse", "torture",
  
  // Spam indicators
  "click here", "buy now", "limited offer", "make money fast",
  "work from home", "mlm", "pyramid scheme",
];

// Severity levels for different word categories
const SEVERITY_MAP = {
  critical: ["rape", "kill", "suicide", "nigger", "faggot", "cunt", "motherfucker"],
  high: ["fuck", "shit", "bitch", "whore", "slut", "dick", "cock", "pussy", "asshole"],
  medium: ["damn", "crap", "bastard", "bloody", "retard", "idiot"],
  low: ["stupid", "dumb", "hate"],
};

/**
 * Check if text contains abusive words
 * @param {string} text - Text to check
 * @returns {object} - { isAbusive, detectedWords, severity, censoredText }
 */
function checkAbusiveContent(text) {
  if (!text || typeof text !== "string") {
    return { isAbusive: false, detectedWords: [], severity: "low", censoredText: text };
  }

  const lowerText = text.toLowerCase();
  const detectedWords = [];
  let highestSeverity = "low";
  let censoredText = text;

  // Check for abusive words
  for (const word of ABUSIVE_WORDS) {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    if (regex.test(lowerText)) {
      detectedWords.push(word);
      
      // Determine severity
      for (const [severity, words] of Object.entries(SEVERITY_MAP)) {
        if (words.includes(word)) {
          if (getSeverityLevel(severity) > getSeverityLevel(highestSeverity)) {
            highestSeverity = severity;
          }
        }
      }

      // Censor the word
      censoredText = censoredText.replace(regex, (match) => {
        return "*".repeat(match.length);
      });
    }
  }

  return {
    isAbusive: detectedWords.length > 0,
    detectedWords: [...new Set(detectedWords)], // Remove duplicates
    severity: highestSeverity,
    censoredText,
  };
}

/**
 * Get numeric severity level for comparison
 */
function getSeverityLevel(severity) {
  const levels = { low: 1, medium: 2, high: 3, critical: 4 };
  return levels[severity] || 0;
}

/**
 * Check if user should be auto-blocked based on severity
 * @param {string} severity - Severity level
 * @returns {boolean}
 */
function shouldAutoBlock(severity) {
  // Auto-block for critical and high severity offenses
  return ["critical", "high"].includes(severity);
}

/**
 * Check if content contains personal information (privacy protection)
 * @param {string} text - Text to check
 * @returns {object} - { hasPI, type, censoredText }
 */
function checkPersonalInfo(text) {
  if (!text || typeof text !== "string") {
    return { hasPI: false, type: [], censoredText: text };
  }

  let censoredText = text;
  const detectedTypes = [];

  // Email pattern
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
  if (emailRegex.test(text)) {
    detectedTypes.push("email");
    censoredText = censoredText.replace(emailRegex, "[EMAIL REMOVED]");
  }

  // Phone pattern (various formats)
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  if (phoneRegex.test(text)) {
    detectedTypes.push("phone");
    censoredText = censoredText.replace(phoneRegex, "[PHONE REMOVED]");
  }

  // Credit card pattern (basic)
  const ccRegex = /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g;
  if (ccRegex.test(text)) {
    detectedTypes.push("credit_card");
    censoredText = censoredText.replace(ccRegex, "[CARD REMOVED]");
  }

  // Address pattern (basic - house number + street)
  const addressRegex = /\b\d{1,5}\s+([A-Z][a-z]*\s*){1,5}(Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Lane|Ln|Boulevard|Blvd)\b/gi;
  if (addressRegex.test(text)) {
    detectedTypes.push("address");
    censoredText = censoredText.replace(addressRegex, "[ADDRESS REMOVED]");
  }

  return {
    hasPI: detectedTypes.length > 0,
    type: detectedTypes,
    censoredText,
  };
}

/**
 * Comprehensive content check
 * @param {string} text - Text to check
 * @returns {object} - Combined results
 */
function moderateContent(text) {
  const abusiveCheck = checkAbusiveContent(text);
  const piCheck = checkPersonalInfo(text);

  return {
    isViolation: abusiveCheck.isAbusive || piCheck.hasPI,
    abusive: abusiveCheck,
    personalInfo: piCheck,
    shouldBlock: shouldAutoBlock(abusiveCheck.severity),
    finalText: piCheck.hasPI ? piCheck.censoredText : abusiveCheck.censoredText,
  };
}

/**
 * Check image for inappropriate content (placeholder - integrate with AI service)
 * @param {string} imageUrl - URL of image to check
 * @returns {Promise<object>}
 */
async function checkInappropriateImage(imageUrl) {
  // TODO: Integrate with AI moderation service (AWS Rekognition, Google Vision API, etc.)
  // For now, return a placeholder
  
  try {
    // In production, call AI service here:
    // const response = await axios.post(AI_SERVICE_URL + '/moderate-image', { imageUrl });
    
    // Placeholder response
    return {
      isInappropriate: false,
      confidence: 0,
      labels: [],
      shouldBlock: false,
    };
  } catch (error) {
    console.error("Image moderation error:", error);
    return {
      isInappropriate: false,
      confidence: 0,
      labels: [],
      shouldBlock: false,
      error: error.message,
    };
  }
}

/**
 * Generate report summary for admin
 */
function generateReportSummary(violations) {
  const summary = {
    total: violations.length,
    bySeverity: { low: 0, medium: 0, high: 0, critical: 0 },
    byType: {},
    recommendation: "review",
  };

  violations.forEach((v) => {
    summary.bySeverity[v.severity] = (summary.bySeverity[v.severity] || 0) + 1;
    summary.byType[v.type] = (summary.byType[v.type] || 0) + 1;
  });

  // Determine recommendation
  if (summary.bySeverity.critical > 0) {
    summary.recommendation = "permanent_ban";
  } else if (summary.bySeverity.high >= 3) {
    summary.recommendation = "temporary_ban";
  } else if (summary.bySeverity.high > 0 || summary.bySeverity.medium >= 5) {
    summary.recommendation = "warning";
  }

  return summary;
}

module.exports = {
  checkAbusiveContent,
  checkPersonalInfo,
  checkInappropriateImage,
  moderateContent,
  shouldAutoBlock,
  generateReportSummary,
  SEVERITY_MAP,
};
