# Razorpay Payment Gateway Setup

## Quick Start Guide

Your ReferralMe mentorship platform now supports real-time payments through Razorpay, India's leading payment gateway.

### Step 1: Create Razorpay Account
1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Sign up for a free account or log in
3. Complete your business verification (required for live payments)

### Step 2: Get API Keys
1. Navigate to **Settings** → **API Keys**
2. **For Testing (Recommended to start with):**
   - Copy your **Test Key ID** (starts with `rzp_test_`)
   - Copy your **Test Key Secret** 
3. **For Live Payments (after testing):**
   - Copy your **Live Key ID** (starts with `rzp_live_`)
   - Copy your **Live Key Secret**

### Step 3: Configure in ReferralMe
1. Visit `/payment-setup` in your ReferralMe app
2. Enter your Razorpay Key ID and Key Secret
3. Choose Test Mode for testing or Live Mode for real transactions
4. Save your configuration

### Step 4: Test Payment Flow
1. Go to the Seeker Dashboard
2. Find a mentor and click "Book Session"
3. Select service, date, and time
4. Proceed to payment
5. Use Razorpay's test card numbers:
   - **Success**: 4111 1111 1111 1111
   - **CVV**: Any 3 digits
   - **Expiry**: Any future date

### Payment Methods Supported
- ✅ **UPI** (Google Pay, PhonePe, Paytm UPI)
- ✅ **Credit/Debit Cards** (Visa, MasterCard, Rupay)
- ✅ **Net Banking** (All major banks)
- ✅ **Wallets** (Paytm, Airtel Money, Freecharge)

### Video Call Integration
After successful payment:
- A video call room is automatically created
- Both mentor and mentee receive the meeting link
- Sessions are recorded in Firestore with payment status
- Real-time session management

### Security Features
- All payments are processed securely by Razorpay
- Payment verification on backend
- Encrypted API key storage
- Transaction logging

### Test vs Live Mode
- **Test Mode**: Use for development and testing (no real money)
- **Live Mode**: For actual transactions (real money)

### Support
- Razorpay: [support.razorpay.com](https://support.razorpay.com)
- Test Cards: [razorpay.com/docs/payments/payments/test-card-upi-details](https://razorpay.com/docs/payments/payments/test-card-upi-details)

---

**Important**: Never share your API secrets publicly. The app stores them securely for your session only.