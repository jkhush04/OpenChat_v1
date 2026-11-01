# VPN Setup and Troubleshooting

*Fictional company for demo purposes.*

## Setup
1. Open **Software Center** on your laptop and install **NovaConnect** (required version **5.2 or higher**).
2. Open NovaConnect and enter the server address **vpn.nova.example**.
3. Sign in with your company email and password.
4. Approve the MFA prompt on the Nova Authenticator app.

## Common problems and fixes
**"Connection timed out" or error 619**
1. Check that your internet works without the VPN.
2. Switch to another network, such as a mobile hotspot.
3. Close and reopen NovaConnect, then try again.
4. Restart your laptop.

**"Authentication failed"**
- Check that your password has not expired. Passwords expire every 90 days.
- Reset your password at password.nova.example if needed.
- Make sure the time on your phone is set to automatic, because MFA codes depend on correct time.

**VPN connects but internal sites do not open**
- Disconnect and reconnect once.
- Clear your browser cache and try again.

**Client version too old**
Update NovaConnect from Software Center to 5.2 or higher.

## When to raise a ticket
If the steps above do not work, raise a ticket in category **Network**.
- Only you are affected: priority **P3**.
- Several people in your team cannot connect: priority **P2**.
- Nobody in the company can connect: priority **P1**.
