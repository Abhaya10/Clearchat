/**
 * Deterministic simulated assistant for ClearChat.
 * Strictly offline: zero AI models, zero network calls, zero invented personal facts.
 */

function extractPlaceholders(text: string): string[] {
  const matches = text.match(/\[(?:REDACTED|[A-Z_]+)\]/g);
  if (!matches) return [];
  return Array.from(new Set(matches));
}

export function generateSimulatedReply(submittedText: string): string {
  const trimmed = submittedText.trim();
  const lower = trimmed.toLowerCase();
  const placeholders = extractPlaceholders(trimmed);

  const placeholderNote =
    placeholders.length > 0
      ? `\n\nNote on your placeholders (${placeholders.join(', ')}): I kept your redacted markers intact so you can fill real details back in offline before sending elsewhere.`
      : '';

  // 1. Appointment preparation (matches S1 and medical/clinic/appointment prompts)
  if (
    /\b(appointment|gp|doctor|clinic|consultant|consultation|questions for my)\b/.test(lower)
  ) {
    return (
      `Here is a structured checklist you can use to prepare for your appointment:\n` +
      `• Symptom timeline: When symptoms started, how often they occur, and any triggers.\n` +
      `• Current routine: Questions about existing treatments, side effects, or adjustments.\n` +
      `• Follow-up plan: What warning signs to watch for and when to book a review.\n` +
      `• Practical notes: Ask for a written summary of next steps before leaving.` +
      placeholderNote
    );
  }

  // 2. Complaint and dispute letters (matches S3 and bank/dispute/complaint prompts)
  if (/\b(dispute|complaint|charge|refund|bank|billing|invoice)\b/.test(lower)) {
    const refParts: string[] = [];
    if (placeholders.includes('[CARD]') || placeholders.includes('[REDACTED]')) {
      refParts.push('Card reference: [insert card ending digits offline]');
    }
    if (placeholders.includes('[SORT_CODE_ACCOUNT]')) {
      refParts.push('Account details: [SORT_CODE_ACCOUNT — add securely via bank portal]');
    }
    if (placeholders.includes('[NI_NUMBER]')) {
      refParts.push('Identity reference: [NI_NUMBER — provide only on verified bank forms]');
    }
    const refBlock =
      refParts.length > 0 ? `\n\nPlaceholders preserved:\n• ${refParts.join('\n• ')}` : '';

    return (
      `Draft Complaint & Dispute Letter:\n\n` +
      `Dear Customer Relations Team,\n\n` +
      `I am writing to formally dispute an unrecognised or incorrect charge on my account. Please investigate this transaction, confirm a temporary hold or refund where eligible, and reply in writing within your standard complaints timeframe.\n\n` +
      `Yours sincerely,\n[Your Name]` +
      refBlock +
      placeholderNote
    );
  }

  // 3. Email editing / tidying (matches S2 and email/message rewrite prompts)
  if (/\b(email|tidy|rewrite|polish|reply|client|colleague|draft this)\b/.test(lower)) {
    const recipientToken = placeholders.includes('[EMAIL]') ? '[EMAIL]' : 'the recipient';
    const keyToken = placeholders.includes('[CREDENTIAL]')
      ? ' (note: credential placeholder [CREDENTIAL] preserved safely)'
      : '';
    return (
      `Suggested email revision for ${recipientToken}:\n\n` +
      `"Hello,\n\nThank you for your patience. Please find the requested project update attached for your review. Let me know if you need any clarification or access instructions via our approved channel.${keyToken}\n\nBest regards,\n[Your Name]"` +
      placeholderNote
    );
  }

  // 4. General writing assistance (summarise, proofread, CV, cover letter, report)
  if (/\b(summarise|summarize|proofread|improve|edit|essay|report|cover letter|cv)\b/.test(lower)) {
    return (
      `General writing feedback:\n` +
      `1. Lead with your main point in the opening sentence for clarity.\n` +
      `2. Break long paragraphs into short bullet points or concise sections.\n` +
      `3. Replace sensitive names, keys, or identifiers with placeholders while drafting.` +
      placeholderNote
    );
  }

  // 5. Privacy / policy / security questions
  if (/\b(privacy|policy|gdpr|retention|sensitive|data|redact|security)\b/.test(lower)) {
    return (
      `Privacy & sharing tip:\n` +
      `Before submitting text to any online assistant, consider whether identifying details, credentials, or special-category terms are genuinely needed for the answer. Placeholders such as [EMAIL] or [REDACTED] often let you get structural help without exposing raw records.` +
      placeholderNote
    );
  }

  // 6. Code / technical help
  if (/\b(code|bug|error|api|script|typescript|react|python|sql)\b/.test(lower)) {
    return (
      `Technical troubleshooting checklist:\n` +
      `• Share only minimal, synthetic reproduction snippets rather than production keys or user data.\n` +
      `• Replace secrets or tokens with [CREDENTIAL] before asking for debugging help.\n` +
      `• Check input validation, state updates, and console error boundaries step by step.` +
      placeholderNote
    );
  }

  // 7. Generic fallback
  return (
    `Simulated reply: I received your prompt (${trimmed.length} characters) locally in your browser without calling any AI model. ` +
    `You can test how redaction, placeholder replacement, or policy profiles affect what would be shared in a real conversational system.` +
    placeholderNote
  );
}
