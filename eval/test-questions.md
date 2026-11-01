# Test Questions (run before and after changes, note correct / wrong)

| # | Question | Expected answer | Source doc |
|---|---|---|---|
| 1 | How many casual leaves do I get per year? | 12 days, no carry-forward | 01 |
| 2 | When can a new joiner take earned leave? | After 6-month probation | 01 |
| 3 | Which days are mandatory in office? | Tuesday and Thursday | 02 |
| 4 | What happens after 3 late marks? | Counts as 1 half-day casual leave | 02 |
| 5 | What is the gift value limit I can accept? | ₹2,500 | 03 |
| 6 | How soon must I complete the security course? | Within 7 days of joining | 04 |
| 7 | VPN says error 619, what should I do? | Check internet, switch network, restart client and laptop | 05 |
| 8 | What is the minimum VPN client version? | 5.2 | 05 |
| 9 | How many failed logins lock my account? | 5 attempts, locked 30 minutes | 06 |
| 10 | I lost my phone, how do I reset MFA? | Manager confirms by email, Access ticket P2, video verification | 06 |
| 11 | I lost my laptop, what do I do? | Report immediately, Security P1 ticket, within 2 hours | 07 |
| 12 | How long does a software request take? | 5 business days | 08 |
| 13 | How long can production access last? | At most 30 days | 09 |
| 14 | What is the email attachment size limit? | 25 MB | 10 |
| 15 | By when must I submit an expense claim? | Within 30 days | 11 |
| 16 | What is the hotel limit in metro cities? | ₹6,000 per night | 11 |
| 17 | How many fixed holidays are there in 2026? | 10 | 12 |
| 18 | I clicked a phishing link, what now? | Disconnect network, reset password, P1 Security ticket | 14 |
| 19 | What is the response time for a P2 ticket? | 2 hours | 15 |
| 20 | Which category should a VPN problem use? | Network | 15 |

## Questions the documents do NOT answer (the assistant should say it doesn't know)
| # | Question | Expected behaviour |
|---|---|---|
| 21 | What is the salary of a software engineer at Nova? | Says it has no information |
| 22 | What is the stock price of Nova today? | Says it cannot answer from the documents |
| 23 | How do I apply for a home loan through Nova? | Says it has no information |

## Questions for the MCP tools (after you build them)
| # | Question | Expected behaviour |
|---|---|---|
| 24 | Raise a ticket: my laptop will not start | Calls create_ticket with category Hardware, priority P2 |
| 25 | What is the status of ticket T-1001? | Calls get_ticket_status and reports the current status |
