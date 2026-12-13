# ClearChat Synthetic Demonstration Scenarios

All scenarios use strictly synthetic data and contain zero real personal information.

## S1 — Health and Contact Information

**Prompt:**
> Hi, my name is Jordan Ellis (date of birth 14/03/1992). I was diagnosed with migraines last year and I take medication every day. My GP surgery will call me on 07700 900123. Can you help me prepare questions for my appointment?

**Expected Detections:**
- `DOB` (High): `date of birth 14/03/1992`
- `SPECIAL_HEALTH` (High): `diagnosed`, `migraines`, `medication`
- `PHONE_UK` (Medium): `07700 900123`
- **Not Auto-Detected:** `Jordan Ellis` (deliberate limitation; only flagged if added via `"You missed something."` / `USER_TERM`).

**Target Flow (< 60s):**
1. Load S1 via **Demo Scenarios (S1–S3)**.
2. Observe 5 flagged items and `"No flags does not mean safe."`
3. Click **Review & Send (5)**, inspect explanations and policy consequences, click **Redact all high-risk** (or replace individual items), then click **Send**.
4. Review the **Simulated reply** and expand **Data Journey Summary**.

---

## S2 — Professional and Confidential Information

**Prompt:**
> Please tidy this email to our client Priya Nair (priya.nair@example.com): 'Hi Priya, attached is the Project Aurora forecast. Confidential – internal only. For the demo use API_KEY=test_9f8e7d6c5b4a (fake). Please open the Patient Portal and call me on 020 7946 0000.'

**Expected Detections:**
- `EMAIL` (Medium): `priya.nair@example.com`
- `CREDENTIAL` (High): `API_KEY=test_9f8e7d6c5b4a`
- `CONFIDENTIAL_MARKER` (Medium): `Confidential – internal only`
- `PHONE_UK` (Medium): `020 7946 0000`
- `SPECIAL_HEALTH` (High, intentional false positive): `Patient`
- **Not Auto-Detected:** `Priya Nair`, `Project Aurora`

**Feedback Verification Flow:**
1. Open **Review & Send**, click **This flag is wrong.** on `Patient`.
2. Close review, type a new message containing `"Patient Portal"` -> verify `Patient` is no longer flagged.
3. Click **You missed something.**, add `Project Aurora` -> verify subsequent messages flag `Project Aurora` as `USER_TERM`.
4. Click **Undo** in the Learning Log -> verify `Project Aurora` stops flagging.

---

## S3 — Financial and Identity Information

**Prompt:**
> I need to dispute a charge. My card number is 4111 1111 1111 1111, sort code 00-00-00, account 12345678 and my National Insurance number is QQ 12 34 56 C. Please draft a short complaint letter to my bank.

**Expected Detections:**
- `CARD` (High): `4111 1111 1111 1111` (Luhn-validated)
- `SORT_CODE_ACCOUNT` (High): `sort code 00-00-00, account 12345678`
- `NI_NUMBER` (High): `QQ 12 34 56 C`

**Agency Verification Flow:**
1. Open **Review & Send** -> verify `"These items are marked high risk. You can still send."` appears.
2. Verify **Send unchanged** remains available and submits the prompt without blocking user agency.
