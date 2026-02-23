export function moderationDecisionEmail(user: string, decision: string, reason: string) {
  return `Hello ${user},\n\nYour report/appeal has been reviewed. Decision: ${decision}.\nReason: ${reason}.\n\nDealit Moderation Team`;
}

export function warningEmail(user: string, reason: string) {
  return `Hello ${user},\n\nA warning has been issued on your account due to: ${reason}. Please review community guidelines.\n\nDealit Compliance Team`;
}

export async function sendEmailMock(to: string, subject: string, body: string) {
  await new Promise((resolve) => setTimeout(resolve, 180));
  return `Email queued to ${to} with subject "${subject}" (${body.length} chars)`;
}
