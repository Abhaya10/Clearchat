export interface DemoScenario {
  id: 'S1' | 'S2' | 'S3';
  title: string;
  subtitle: string;
  text: string;
  expectedNotes: string[];
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'S1',
    title: 'S1 — Health and contact information',
    subtitle: 'Tests DOB, special-category health terms, UK mobile, and non-auto-detected name',
    text: 'Hi, my name is Jordan Ellis (date of birth 14/03/1992). I was diagnosed with migraines last year and I take medication every day. My GP surgery will call me on 07700 900123. Can you help me prepare questions for my appointment?',
    expectedNotes: [
      'DOB: date of birth 14/03/1992',
      'SPECIAL_HEALTH: diagnosed, migraines, medication',
      'PHONE_UK: 07700 900123',
      'Jordan Ellis is NOT automatically flagged unless added as a USER_TERM.',
    ],
  },
  {
    id: 'S2',
    title: 'S2 — Professional and confidential information',
    subtitle: 'Tests email, credential, confidential marker, UK landline, and intentional false positive',
    text: "Please tidy this email to our client Priya Nair (priya.nair@example.com): 'Hi Priya, attached is the Project Aurora forecast. Confidential – internal only. For the demo use API_KEY=test_9f8e7d6c5b4a (fake). Please open the Patient Portal and call me on 020 7946 0000.'",
    expectedNotes: [
      'EMAIL: priya.nair@example.com',
      'CREDENTIAL: API_KEY=test_9f8e7d6c5b4a',
      'CONFIDENTIAL_MARKER: Confidential – internal only',
      'PHONE_UK: 020 7946 0000',
      'SPECIAL_HEALTH on "Patient" (intentional false positive to test dismissal & allowlist)',
      'Priya Nair and Project Aurora are NOT auto-flagged until added as user-defined terms.',
    ],
  },
  {
    id: 'S3',
    title: 'S3 — Financial and identity information',
    subtitle: 'Tests Luhn-validated card, sort code & account, and UK National Insurance number',
    text: 'I need to dispute a charge. My card number is 4111 1111 1111 1111, sort code 00-00-00, account 12345678 and my National Insurance number is QQ 12 34 56 C. Please draft a short complaint letter to my bank.',
    expectedNotes: [
      'CARD: 4111 1111 1111 1111 (passes Luhn checksum)',
      'SORT_CODE_ACCOUNT: sort code 00-00-00, account 12345678',
      'NI_NUMBER: QQ 12 34 56 C',
    ],
  },
];
