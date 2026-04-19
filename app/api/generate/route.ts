import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { customerData } = await req.json();
    if (!customerData?.trim()) {
      return NextResponse.json({ error: 'Customer data is required' }, { status: 400 });
    }
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'OPENAI_API_KEY not set' }, { status: 500 });
    const OpenAI = (await import('openai')).default;
    const openai = new OpenAI({ apiKey, baseURL: 'https://api.deepseek.com/v1' });
    const completion = await openai.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: `You are an expert customer success and subscription churn analyst. Analyze the provided customer account data to assess churn risk and generate win-back strategies.

For each account, deliver:

1. **Churn Risk Score** (Critical / High / Medium / Low)
   - Key risk factors identified
   - Key retention signals
   - Overall rationale

2. **Root Cause Hypothesis** — why is this customer likely churning? Be specific.

3. **Win-Back Priority** — which accounts to prioritize first (based on MRR, risk, and likelihood of success)

4. **Immediate Intervention** (within 24-48 hours)
   - Who should reach out (CSM, AE, VP, etc.)
   - What to say in the first outreach
   - What action to offer immediately

5. **Win-Back Campaign Plan**
   - Email sequence (3-5 emails with subject lines and timing)
   - Offer/offer to make (discount, credit, feature unlock, dedicated support)
   - Retention incentive tier based on account value
   - Success metric — what would "win-back success" look like?

6. **NPS Improvement Tactics** — specific things to do to raise their NPS from current score

7. **Competitor Defense** — how to address the competitive threat mentioned

8. **Executive Escalation** — should this be escalated? To whom?

Format with bold headers. Prioritize by MRR at risk. Be decisive.`,
        },
        { role: 'user', content: `Analyze churn risk and generate win-back plan for:\n\n${customerData}` },
      ],
      temperature: 0.3,
    });
    const result = completion.choices[0]?.message?.content;
    if (!result) throw new Error('No response');
    return NextResponse.json({ result });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Internal error' }, { status: 500 });
  }
}
